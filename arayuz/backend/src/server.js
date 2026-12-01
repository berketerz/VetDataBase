import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, getNextId } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Helper for consistent SQLite errors
function handleError(res, err) {
  console.error(err);
  const msg = err?.message || 'Sunucu hatası';
  if (msg.includes('UNIQUE') || msg.includes('PRIMARY KEY')) {
    return res.status(409).json({ error: 'Bu kayıt zaten mevcut (benzersiz anahtar çakışması).' });
  }
  if (msg.includes('FOREIGN KEY')) {
    return res.status(400).json({ error: 'İlişkili kayıt bulunduğu için bu işlem yapılamadı veya geçersiz referans gönderildi.' });
  }
  return res.status(500).json({ error: msg });
}

// ============================================================================
// 0. HEALTH & DASHBOARD (GENEL BAKIŞ)
// ============================================================================
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'sqlite', timestamp: new Date().toISOString() });
});

app.get('/api/dashboard', (_req, res) => {
  try {
    const toplamHayvan = db.prepare('SELECT COUNT(*) AS cnt FROM Hayvan').get().cnt;
    const toplamSahip = db.prepare('SELECT COUNT(*) AS cnt FROM Sahip').get().cnt;
    const toplamHekim = db.prepare('SELECT COUNT(*) AS cnt FROM Veteriner_Hekim').get().cnt;
    const toplamIlac = db.prepare('SELECT COUNT(*) AS cnt FROM Ilac').get().cnt;
    const toplamAsiTuru = db.prepare('SELECT COUNT(*) AS cnt FROM Asi').get().cnt;

    // Son ay / aktif dönem sayıları (veritabanındaki en güncel aya veya tüm son 30 güne göre)
    const buAyMuayene = db.prepare('SELECT COUNT(*) AS cnt FROM Muayene').get().cnt;
    const buAyAsi = db.prepare('SELECT COUNT(*) AS cnt FROM Asi_Uygulama').get().cnt;
    const buAyRecete = db.prepare('SELECT COUNT(*) AS cnt FROM Recete').get().cnt;

    const sonMuayeneler = db.prepare(`
      SELECT
        M.hayvan_ID,
        M.vet_ID,
        M.muayene_tarihi,
        M.tani,
        M.notlar,
        H.ad AS hayvan_ad,
        H.tur AS hayvan_tur,
        H.irk AS hayvan_irk,
        V.ad AS vet_ad,
        V.soyad AS vet_soyad,
        V.uzmanlik_alani
      FROM Muayene M
      INNER JOIN Hayvan H ON M.hayvan_ID = H.hayvan_ID
      INNER JOIN Veteriner_Hekim V ON M.vet_ID = V.vet_ID
      ORDER BY M.muayene_tarihi DESC, M.hayvan_ID DESC
      LIMIT 5
    `).all();

    const turRaw = db.prepare(`
      SELECT tur, COUNT(*) AS sayi
      FROM Hayvan
      GROUP BY tur
    `).all();

    const buckets = { Kedi: 0, 'Köpek': 0, 'Kuş': 0, 'Diğer': 0 };
    for (const row of turRaw) {
      if (row.tur === 'Kedi' || row.tur === 'Köpek' || row.tur === 'Kuş') {
        buckets[row.tur] += row.sayi;
      } else {
        buckets['Diğer'] += row.sayi;
      }
    }

    const turDagilimi = Object.entries(buckets).map(([tur, sayi]) => ({
      tur,
      sayi,
      yuzde: toplamHayvan > 0 ? Number(((sayi / toplamHayvan) * 100).toFixed(1)) : 0
    }));

    res.json({
      kpi: {
        kayitliHayvan: toplamHayvan,
        buAykiMuayene: buAyMuayene,
        buAykiAsi: buAyAsi,
        buAykiRecete: buAyRecete,
        veterinerHekim: toplamHekim,
        hayvanSahibi: toplamSahip,
        ilacSayisi: toplamIlac,
        asiTuruSayisi: toplamAsiTuru
      },
      sonMuayeneler,
      turDagilimi
    });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 1. HAYVANLAR (GET list with search/filter/sort/pagination, POST, PUT, DELETE)
// ============================================================================
app.get('/api/hayvanlar', (req, res) => {
  try {
    const search = (req.query.search || '').toString().trim().toLowerCase();
    const tur = (req.query.tur || '').toString().trim();
    const cinsiyet = (req.query.cinsiyet || '').toString().trim();
    const sortBy = (req.query.sortBy || 'hayvan_ID').toString();
    const sortDir = (req.query.sortDir || 'desc').toString().toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const where = [];
    const params = [];

    if (search) {
      where.push(`(
        LOWER(H.ad) LIKE ? OR
        LOWER(COALESCE(H.irk, '')) LIKE ? OR
        CAST(H.hayvan_ID AS TEXT) LIKE ? OR
        LOWER(S.ad || ' ' || S.soyad) LIKE ?
      )`);
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    if (tur && tur !== 'Tümü') {
      if (tur === 'Diğer') {
        where.push(`H.tur NOT IN ('Kedi', 'Köpek', 'Kuş')`);
      } else {
        where.push(`H.tur = ?`);
        params.push(tur);
      }
    }

    if (cinsiyet && cinsiyet !== 'Tümü') {
      where.push(`H.cinsiyet = ?`);
      params.push(cinsiyet);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const allowedSorts = {
      hayvan_ID: 'H.hayvan_ID',
      ad: 'H.ad',
      tur: 'H.tur',
      dogum_tarihi: 'H.dogum_tarihi',
      son_muayene: 'son_muayene'
    };
    const orderCol = allowedSorts[sortBy] || 'H.hayvan_ID';

    const rows = db.prepare(`
      SELECT
        H.hayvan_ID,
        H.ad,
        H.tur,
        H.irk,
        H.cinsiyet,
        H.dogum_tarihi,
        H.sahip_ID,
        S.ad || ' ' || S.soyad AS sahip_ad_soyad,
        (SELECT MAX(M.muayene_tarihi) FROM Muayene M WHERE M.hayvan_ID = H.hayvan_ID) AS son_muayene
      FROM Hayvan H
      INNER JOIN Sahip S ON H.sahip_ID = S.sahip_ID
      ${whereSql}
      ORDER BY ${orderCol} ${sortDir}, H.hayvan_ID DESC
    `).all(...params);

    res.json({ items: rows, total: rows.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/hayvanlar', (req, res) => {
  try {
    const { ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID } = req.body;
    if (!ad || !tur || !sahip_ID) {
      return res.status(400).json({ error: 'Hayvan adı, türü ve sahibi zorunludur.' });
    }
    const nextId = getNextId('Hayvan', 'hayvan_ID');
    db.prepare(`
      INSERT INTO Hayvan (hayvan_ID, ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(nextId, ad.trim(), tur.trim(), (irk || '').trim(), (cinsiyet || 'Dişi').trim(), dogum_tarihi || null, Number(sahip_ID));

    const created = db.prepare('SELECT * FROM Hayvan WHERE hayvan_ID = ?').get(nextId);
    res.status(201).json(created);
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/hayvanlar/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID } = req.body;
    if (!ad || !tur || !sahip_ID) {
      return res.status(400).json({ error: 'Hayvan adı, türü ve sahibi zorunludur.' });
    }
    const result = db.prepare(`
      UPDATE Hayvan
      SET ad = ?, tur = ?, irk = ?, cinsiyet = ?, dogum_tarihi = ?, sahip_ID = ?
      WHERE hayvan_ID = ?
    `).run(ad.trim(), tur.trim(), (irk || '').trim(), (cinsiyet || 'Dişi').trim(), dogum_tarihi || null, Number(sahip_ID), id);

    if (result.changes === 0) return res.status(404).json({ error: 'Hayvan bulunamadı.' });
    const updated = db.prepare('SELECT * FROM Hayvan WHERE hayvan_ID = ?').get(id);
    res.json(updated);
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/hayvanlar/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM Hayvan WHERE hayvan_ID = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Hayvan bulunamadı.' });
    res.json({ deleted: true, hayvan_ID: id });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 2. HAYVAN SAHİPLERİ + TELEFONLAR (Sahip & Sahip_Telefon)
// ============================================================================
app.get('/api/sahipler', (req, res) => {
  try {
    const search = (req.query.search || '').toString().trim().toLowerCase();
    const sahipler = db.prepare(`
      SELECT
        S.sahip_ID,
        S.ad,
        S.soyad,
        S.adres,
        (SELECT COUNT(*) FROM Hayvan H WHERE H.sahip_ID = S.sahip_ID) AS hayvan_sayisi
      FROM Sahip S
      ORDER BY S.sahip_ID DESC
    `).all();

    const telefonRows = db.prepare('SELECT sahip_ID, tel_no FROM Sahip_Telefon').all();
    const telMap = new Map();
    for (const row of telefonRows) {
      if (!telMap.has(row.sahip_ID)) telMap.set(row.sahip_ID, []);
      telMap.get(row.sahip_ID).push(row.tel_no);
    }

    let items = sahipler.map((s) => ({
      ...s,
      telefonlar: telMap.get(s.sahip_ID) || []
    }));

    if (search) {
      items = items.filter((s) =>
        `${s.ad} ${s.soyad}`.toLowerCase().includes(search) ||
        (s.adres || '').toLowerCase().includes(search) ||
        String(s.sahip_ID).includes(search) ||
        s.telefonlar.some((t) => t.toLowerCase().includes(search))
      );
    }

    res.json({ items, total: items.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/sahipler', (req, res) => {
  try {
    const { ad, soyad, adres, telefonlar } = req.body;
    if (!ad || !soyad) {
      return res.status(400).json({ error: 'Ad ve soyad zorunludur.' });
    }
    const nextId = getNextId('Sahip', 'sahip_ID');
    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare('INSERT INTO Sahip (sahip_ID, ad, soyad, adres) VALUES (?, ?, ?, ?)')
        .run(nextId, ad.trim(), soyad.trim(), (adres || '').trim());

      const insertTel = db.prepare('INSERT OR IGNORE INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (?, ?)');
      const cleanedPhones = Array.isArray(telefonlar)
        ? telefonlar.map((t) => String(t).trim()).filter(Boolean)
        : [];
      for (const tel of cleanedPhones) {
        insertTel.run(nextId, tel);
      }
      db.exec('COMMIT;');
    } catch (e) {
      db.exec('ROLLBACK;');
      throw e;
    }

    res.status(201).json({ sahip_ID: nextId, ad, soyad, adres, telefonlar: telefonlar || [] });
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/sahipler/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { ad, soyad, adres, telefonlar } = req.body;
    if (!ad || !soyad) {
      return res.status(400).json({ error: 'Ad ve soyad zorunludur.' });
    }
    db.exec('BEGIN TRANSACTION;');
    try {
      const result = db.prepare('UPDATE Sahip SET ad = ?, soyad = ?, adres = ? WHERE sahip_ID = ?')
        .run(ad.trim(), soyad.trim(), (adres || '').trim(), id);
      if (result.changes === 0) {
        db.exec('ROLLBACK;');
        return res.status(404).json({ error: 'Hayvan sahibi bulunamadı.' });
      }
      if (Array.isArray(telefonlar)) {
        db.prepare('DELETE FROM Sahip_Telefon WHERE sahip_ID = ?').run(id);
        const insertTel = db.prepare('INSERT OR IGNORE INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (?, ?)');
        for (const tel of telefonlar.map((t) => String(t).trim()).filter(Boolean)) {
          insertTel.run(id, tel);
        }
      }
      db.exec('COMMIT;');
    } catch (e) {
      db.exec('ROLLBACK;');
      throw e;
    }

    res.json({ sahip_ID: id, ad, soyad, adres, telefonlar: telefonlar || [] });
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/sahipler/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const animalCount = db.prepare('SELECT COUNT(*) AS cnt FROM Hayvan WHERE sahip_ID = ?').get(id).cnt;
    if (animalCount > 0) {
      return res.status(400).json({
        error: `Bu sahibe kayıtlı ${animalCount} hayvan bulunduğu için silinemez. Önce hayvan kayıtlarını aktarın veya silin.`
      });
    }
    const result = db.prepare('DELETE FROM Sahip WHERE sahip_ID = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Hayvan sahibi bulunamadı.' });
    res.json({ deleted: true, sahip_ID: id });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 3. VETERİNER HEKİMLER (Veteriner_Hekim)
// ============================================================================
app.get('/api/hekimler', (_req, res) => {
  try {
    const items = db.prepare(`
      SELECT
        V.*,
        (SELECT COUNT(*) FROM Muayene M WHERE M.vet_ID = V.vet_ID) AS muayene_sayisi,
        (SELECT COUNT(*) FROM Recete R WHERE R.vet_ID = V.vet_ID) AS recete_sayisi
      FROM Veteriner_Hekim V
      ORDER BY V.vet_ID ASC
    `).all();
    res.json({ items, total: items.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/hekimler', (req, res) => {
  try {
    const { ad, soyad, uzmanlik_alani, tel_no } = req.body;
    if (!ad || !soyad) return res.status(400).json({ error: 'Hekim adı ve soyadı zorunludur.' });
    const nextId = getNextId('Veteriner_Hekim', 'vet_ID');
    db.prepare(
      'INSERT INTO Veteriner_Hekim (vet_ID, ad, soyad, uzmanlik_alani, tel_no) VALUES (?, ?, ?, ?, ?)'
    ).run(nextId, ad.trim(), soyad.trim(), (uzmanlik_alani || 'Genel muayene').trim(), (tel_no || '').trim());
    res.status(201).json(db.prepare('SELECT * FROM Veteriner_Hekim WHERE vet_ID = ?').get(nextId));
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/hekimler/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { ad, soyad, uzmanlik_alani, tel_no } = req.body;
    const result = db.prepare(
      'UPDATE Veteriner_Hekim SET ad = ?, soyad = ?, uzmanlik_alani = ?, tel_no = ? WHERE vet_ID = ?'
    ).run(ad.trim(), soyad.trim(), (uzmanlik_alani || '').trim(), (tel_no || '').trim(), id);
    if (result.changes === 0) return res.status(404).json({ error: 'Veteriner hekim bulunamadı.' });
    res.json(db.prepare('SELECT * FROM Veteriner_Hekim WHERE vet_ID = ?').get(id));
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/hekimler/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM Veteriner_Hekim WHERE vet_ID = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Veteriner hekim bulunamadı.' });
    res.json({ deleted: true, vet_ID: id });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 4. MUAYENELER (Muayene — Composite PK: hayvan_ID, vet_ID, muayene_tarihi)
// ============================================================================
app.get('/api/muayeneler', (req, res) => {
  try {
    const search = (req.query.search || '').toString().trim().toLowerCase();
    const uzmanlik = (req.query.uzmanlik || '').toString().trim();

    let rows = db.prepare(`
      SELECT
        M.hayvan_ID,
        M.vet_ID,
        M.muayene_tarihi,
        M.tani,
        M.notlar,
        H.ad AS hayvan_ad,
        H.tur AS hayvan_tur,
        H.irk AS hayvan_irk,
        V.ad || ' ' || V.soyad AS vet_ad_soyad,
        V.uzmanlik_alani
      FROM Muayene M
      INNER JOIN Hayvan H ON M.hayvan_ID = H.hayvan_ID
      INNER JOIN Veteriner_Hekim V ON M.vet_ID = V.vet_ID
      ORDER BY M.muayene_tarihi DESC, M.hayvan_ID DESC
    `).all();

    if (search) {
      rows = rows.filter((r) =>
        r.hayvan_ad.toLowerCase().includes(search) ||
        r.vet_ad_soyad.toLowerCase().includes(search) ||
        (r.tani || '').toLowerCase().includes(search) ||
        (r.notlar || '').toLowerCase().includes(search)
      );
    }
    if (uzmanlik && uzmanlik !== 'Tümü') {
      rows = rows.filter((r) => r.uzmanlik_alani === uzmanlik);
    }

    res.json({ items: rows, total: rows.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/muayeneler', (req, res) => {
  try {
    const { hayvan_ID, vet_ID, muayene_tarihi, tani, notlar } = req.body;
    if (!hayvan_ID || !vet_ID || !muayene_tarihi) {
      return res.status(400).json({ error: 'Hayvan, veteriner hekim ve muayene tarihi zorunludur.' });
    }
    db.prepare(`
      INSERT INTO Muayene (hayvan_ID, vet_ID, muayene_tarihi, tani, notlar)
      VALUES (?, ?, ?, ?, ?)
    `).run(Number(hayvan_ID), Number(vet_ID), muayene_tarihi, (tani || '').trim(), (notlar || '').trim());
    res.status(201).json({ hayvan_ID: Number(hayvan_ID), vet_ID: Number(vet_ID), muayene_tarihi, tani, notlar });
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/muayeneler', (req, res) => {
  try {
    const { old_hayvan_ID, old_vet_ID, old_muayene_tarihi, hayvan_ID, vet_ID, muayene_tarihi, tani, notlar } = req.body;
    const result = db.prepare(`
      UPDATE Muayene
      SET hayvan_ID = ?, vet_ID = ?, muayene_tarihi = ?, tani = ?, notlar = ?
      WHERE hayvan_ID = ? AND vet_ID = ? AND muayene_tarihi = ?
    `).run(
      Number(hayvan_ID),
      Number(vet_ID),
      muayene_tarihi,
      (tani || '').trim(),
      (notlar || '').trim(),
      Number(old_hayvan_ID),
      Number(old_vet_ID),
      old_muayene_tarihi
    );
    if (result.changes === 0) return res.status(404).json({ error: 'Muayene kaydı bulunamadı.' });
    res.json({ updated: true });
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/muayeneler', (req, res) => {
  try {
    const hayvan_ID = Number(req.query.hayvan_ID);
    const vet_ID = Number(req.query.vet_ID);
    const muayene_tarihi = String(req.query.muayene_tarihi || '');
    const result = db.prepare(`
      DELETE FROM Muayene WHERE hayvan_ID = ? AND vet_ID = ? AND muayene_tarihi = ?
    `).run(hayvan_ID, vet_ID, muayene_tarihi);
    if (result.changes === 0) return res.status(404).json({ error: 'Muayene kaydı bulunamadı.' });
    res.json({ deleted: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 5. AŞI TANIMLARI (Asi) & AŞI UYGULAMALARI (Asi_Uygulama)
// ============================================================================
app.get('/api/asilar', (_req, res) => {
  try {
    const items = db.prepare(`
      SELECT
        A.*,
        (SELECT COUNT(*) FROM Asi_Uygulama AU WHERE AU.asi_ID = A.asi_ID) AS uygulama_sayisi
      FROM Asi A
      ORDER BY A.asi_ID ASC
    `).all();
    res.json({ items, total: items.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/asilar', (req, res) => {
  try {
    const { ad, gecerlilik_suresi } = req.body;
    if (!ad) return res.status(400).json({ error: 'Aşı adı zorunludur.' });
    const nextId = getNextId('Asi', 'asi_ID');
    db.prepare('INSERT INTO Asi (asi_ID, ad, gecerlilik_suresi) VALUES (?, ?, ?)')
      .run(nextId, ad.trim(), (gecerlilik_suresi || '1 Yıl').trim());
    res.status(201).json(db.prepare('SELECT * FROM Asi WHERE asi_ID = ?').get(nextId));
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/asilar/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { ad, gecerlilik_suresi } = req.body;
    const result = db.prepare('UPDATE Asi SET ad = ?, gecerlilik_suresi = ? WHERE asi_ID = ?')
      .run(ad.trim(), (gecerlilik_suresi || '').trim(), id);
    if (result.changes === 0) return res.status(404).json({ error: 'Aşı tanımı bulunamadı.' });
    res.json(db.prepare('SELECT * FROM Asi WHERE asi_ID = ?').get(id));
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/asilar/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM Asi WHERE asi_ID = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Aşı tanımı bulunamadı.' });
    res.json({ deleted: true, asi_ID: id });
  } catch (err) {
    handleError(res, err);
  }
});

app.get('/api/asi-uygulamalari', (req, res) => {
  try {
    const search = (req.query.search || '').toString().trim().toLowerCase();
    let rows = db.prepare(`
      SELECT
        AU.hayvan_ID,
        AU.asi_ID,
        AU.asilama_tarihi,
        H.ad AS hayvan_ad,
        H.tur AS hayvan_tur,
        H.irk AS hayvan_irk,
        S.ad || ' ' || S.soyad AS sahip_ad_soyad,
        A.ad AS asi_ad,
        A.gecerlilik_suresi
      FROM Asi_Uygulama AU
      INNER JOIN Hayvan H ON AU.hayvan_ID = H.hayvan_ID
      INNER JOIN Sahip S ON H.sahip_ID = S.sahip_ID
      INNER JOIN Asi A ON AU.asi_ID = A.asi_ID
      ORDER BY AU.asilama_tarihi DESC, AU.hayvan_ID DESC
    `).all();

    if (search) {
      rows = rows.filter((r) =>
        r.hayvan_ad.toLowerCase().includes(search) ||
        r.asi_ad.toLowerCase().includes(search) ||
        r.sahip_ad_soyad.toLowerCase().includes(search)
      );
    }
    res.json({ items: rows, total: rows.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/asi-uygulamalari', (req, res) => {
  try {
    const { hayvan_ID, asi_ID, asilama_tarihi } = req.body;
    if (!hayvan_ID || !asi_ID || !asilama_tarihi) {
      return res.status(400).json({ error: 'Hayvan, aşı türü ve aşılama tarihi zorunludur.' });
    }
    db.prepare('INSERT INTO Asi_Uygulama (hayvan_ID, asi_ID, asilama_tarihi) VALUES (?, ?, ?)')
      .run(Number(hayvan_ID), Number(asi_ID), asilama_tarihi);
    res.status(201).json({ hayvan_ID: Number(hayvan_ID), asi_ID: Number(asi_ID), asilama_tarihi });
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/asi-uygulamalari', (req, res) => {
  try {
    const hayvan_ID = Number(req.query.hayvan_ID);
    const asi_ID = Number(req.query.asi_ID);
    const asilama_tarihi = String(req.query.asilama_tarihi || '');
    const result = db.prepare(
      'DELETE FROM Asi_Uygulama WHERE hayvan_ID = ? AND asi_ID = ? AND asilama_tarihi = ?'
    ).run(hayvan_ID, asi_ID, asilama_tarihi);
    if (result.changes === 0) return res.status(404).json({ error: 'Aşı uygulaması bulunamadı.' });
    res.json({ deleted: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 6. REÇETELER (Recete — Ternary Composite PK: hayvan_ID, vet_ID, ilac_ID, recete_tarihi)
// ============================================================================
app.get('/api/receteler', (req, res) => {
  try {
    const search = (req.query.search || '').toString().trim().toLowerCase();
    let rows = db.prepare(`
      SELECT
        R.hayvan_ID,
        R.vet_ID,
        R.ilac_ID,
        R.recete_tarihi,
        R.doz,
        R.miktar,
        H.ad AS hayvan_ad,
        H.tur AS hayvan_tur,
        H.irk AS hayvan_irk,
        V.ad || ' ' || V.soyad AS vet_ad_soyad,
        I.ad AS ilac_ad,
        I.tur AS ilac_tur,
        I.fiyat AS birim_fiyat,
        ROUND(R.miktar * I.fiyat, 2) AS toplam_tutar
      FROM Recete R
      INNER JOIN Hayvan H ON R.hayvan_ID = H.hayvan_ID
      INNER JOIN Veteriner_Hekim V ON R.vet_ID = V.vet_ID
      INNER JOIN Ilac I ON R.ilac_ID = I.ilac_ID
      ORDER BY R.recete_tarihi DESC, R.hayvan_ID DESC
    `).all();

    if (search) {
      rows = rows.filter((r) =>
        r.hayvan_ad.toLowerCase().includes(search) ||
        r.vet_ad_soyad.toLowerCase().includes(search) ||
        r.ilac_ad.toLowerCase().includes(search) ||
        (r.doz || '').toLowerCase().includes(search)
      );
    }
    res.json({ items: rows, total: rows.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/receteler', (req, res) => {
  try {
    const { hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar } = req.body;
    if (!hayvan_ID || !vet_ID || !ilac_ID || !recete_tarihi) {
      return res.status(400).json({ error: 'Hayvan, veteriner hekim, ilaç ve reçete tarihi zorunludur.' });
    }
    db.prepare(`
      INSERT INTO Recete (hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(Number(hayvan_ID), Number(vet_ID), Number(ilac_ID), recete_tarihi, (doz || '').trim(), Number(miktar) || 1);
    res.status(201).json({ hayvan_ID: Number(hayvan_ID), vet_ID: Number(vet_ID), ilac_ID: Number(ilac_ID), recete_tarihi, doz, miktar: Number(miktar) || 1 });
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/receteler', (req, res) => {
  try {
    const {
      old_hayvan_ID, old_vet_ID, old_ilac_ID, old_recete_tarihi,
      hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar
    } = req.body;
    const result = db.prepare(`
      UPDATE Recete
      SET hayvan_ID = ?, vet_ID = ?, ilac_ID = ?, recete_tarihi = ?, doz = ?, miktar = ?
      WHERE hayvan_ID = ? AND vet_ID = ? AND ilac_ID = ? AND recete_tarihi = ?
    `).run(
      Number(hayvan_ID), Number(vet_ID), Number(ilac_ID), recete_tarihi, (doz || '').trim(), Number(miktar) || 1,
      Number(old_hayvan_ID), Number(old_vet_ID), Number(old_ilac_ID), old_recete_tarihi
    );
    if (result.changes === 0) return res.status(404).json({ error: 'Reçete bulunamadı.' });
    res.json({ updated: true });
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/receteler', (req, res) => {
  try {
    const hayvan_ID = Number(req.query.hayvan_ID);
    const vet_ID = Number(req.query.vet_ID);
    const ilac_ID = Number(req.query.ilac_ID);
    const recete_tarihi = String(req.query.recete_tarihi || '');
    const result = db.prepare(`
      DELETE FROM Recete
      WHERE hayvan_ID = ? AND vet_ID = ? AND ilac_ID = ? AND recete_tarihi = ?
    `).run(hayvan_ID, vet_ID, ilac_ID, recete_tarihi);
    if (result.changes === 0) return res.status(404).json({ error: 'Reçete bulunamadı.' });
    res.json({ deleted: true });
  } catch (err) {
    handleError(res, err);
  }
});

// ============================================================================
// 7. İLAÇLAR (Ilac)
// ============================================================================
app.get('/api/ilaclar', (req, res) => {
  try {
    const search = (req.query.search || '').toString().trim().toLowerCase();
    const tur = (req.query.tur || '').toString().trim();

    let rows = db.prepare(`
      SELECT
        I.*,
        (SELECT COUNT(*) FROM Recete R WHERE R.ilac_ID = I.ilac_ID) AS recete_sayisi
      FROM Ilac I
      ORDER BY I.ilac_ID ASC
    `).all();

    if (search) {
      rows = rows.filter((r) =>
        r.ad.toLowerCase().includes(search) ||
        (r.tur || '').toLowerCase().includes(search) ||
        String(r.ilac_ID).includes(search)
      );
    }
    if (tur && tur !== 'Tümü') {
      rows = rows.filter((r) => r.tur === tur);
    }

    res.json({ items: rows, total: rows.length });
  } catch (err) {
    handleError(res, err);
  }
});

app.post('/api/ilaclar', (req, res) => {
  try {
    const { ad, tur, fiyat } = req.body;
    if (!ad) return res.status(400).json({ error: 'İlaç adı zorunludur.' });
    const nextId = getNextId('Ilac', 'ilac_ID');
    db.prepare('INSERT INTO Ilac (ilac_ID, ad, tur, fiyat) VALUES (?, ?, ?, ?)')
      .run(nextId, ad.trim(), (tur || '').trim(), Number(fiyat) || 0);
    res.status(201).json(db.prepare('SELECT * FROM Ilac WHERE ilac_ID = ?').get(nextId));
  } catch (err) {
    handleError(res, err);
  }
});

app.put('/api/ilaclar/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { ad, tur, fiyat } = req.body;
    const result = db.prepare('UPDATE Ilac SET ad = ?, tur = ?, fiyat = ? WHERE ilac_ID = ?')
      .run(ad.trim(), (tur || '').trim(), Number(fiyat) || 0, id);
    if (result.changes === 0) return res.status(404).json({ error: 'İlaç bulunamadı.' });
    res.json(db.prepare('SELECT * FROM Ilac WHERE ilac_ID = ?').get(id));
  } catch (err) {
    handleError(res, err);
  }
});

app.delete('/api/ilaclar/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM Ilac WHERE ilac_ID = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'İlaç bulunamadı.' });
    res.json({ deleted: true, ilac_ID: id });
  } catch (err) {
    handleError(res, err);
  }
});

// Optional: Serve built Angular frontend when available (single-command demo mode)
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist', 'frontend', 'browser');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(frontendDist, 'index.html'));
    }
    return next();
  });
}

app.listen(PORT, () => {
  console.log(`VetDataBase API sunucusu http://localhost:${PORT} adresinde çalışıyor.`);
});
