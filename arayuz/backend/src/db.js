import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'vetdatabase.sqlite');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS Sahip (
      sahip_ID INTEGER PRIMARY KEY,
      ad TEXT NOT NULL,
      soyad TEXT NOT NULL,
      adres TEXT
    );

    CREATE TABLE IF NOT EXISTS Sahip_Telefon (
      sahip_ID INTEGER NOT NULL,
      tel_no TEXT NOT NULL,
      PRIMARY KEY (sahip_ID, tel_no),
      FOREIGN KEY (sahip_ID) REFERENCES Sahip(sahip_ID) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS Hayvan (
      hayvan_ID INTEGER PRIMARY KEY,
      ad TEXT NOT NULL,
      tur TEXT NOT NULL,
      irk TEXT,
      cinsiyet TEXT,
      dogum_tarihi TEXT,
      sahip_ID INTEGER NOT NULL,
      FOREIGN KEY (sahip_ID) REFERENCES Sahip(sahip_ID) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS Veteriner_Hekim (
      vet_ID INTEGER PRIMARY KEY,
      ad TEXT NOT NULL,
      soyad TEXT NOT NULL,
      uzmanlik_alani TEXT,
      tel_no TEXT
    );

    CREATE TABLE IF NOT EXISTS Ilac (
      ilac_ID INTEGER PRIMARY KEY,
      ad TEXT NOT NULL,
      tur TEXT,
      fiyat REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS Asi (
      asi_ID INTEGER PRIMARY KEY,
      ad TEXT NOT NULL,
      gecerlilik_suresi TEXT
    );

    CREATE TABLE IF NOT EXISTS Muayene (
      hayvan_ID INTEGER NOT NULL,
      vet_ID INTEGER NOT NULL,
      muayene_tarihi TEXT NOT NULL,
      tani TEXT,
      notlar TEXT,
      PRIMARY KEY (hayvan_ID, vet_ID, muayene_tarihi),
      FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID) ON DELETE CASCADE,
      FOREIGN KEY (vet_ID) REFERENCES Veteriner_Hekim(vet_ID) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS Asi_Uygulama (
      hayvan_ID INTEGER NOT NULL,
      asi_ID INTEGER NOT NULL,
      asilama_tarihi TEXT NOT NULL,
      PRIMARY KEY (hayvan_ID, asi_ID, asilama_tarihi),
      FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID) ON DELETE CASCADE,
      FOREIGN KEY (asi_ID) REFERENCES Asi(asi_ID) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS Recete (
      hayvan_ID INTEGER NOT NULL,
      vet_ID INTEGER NOT NULL,
      ilac_ID INTEGER NOT NULL,
      recete_tarihi TEXT NOT NULL,
      doz TEXT,
      miktar INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (hayvan_ID, vet_ID, ilac_ID, recete_tarihi),
      FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID) ON DELETE CASCADE,
      FOREIGN KEY (vet_ID) REFERENCES Veteriner_Hekim(vet_ID) ON DELETE RESTRICT,
      FOREIGN KEY (ilac_ID) REFERENCES Ilac(ilac_ID) ON DELETE RESTRICT
    );
  `);

  const count = db.prepare('SELECT COUNT(*) AS cnt FROM Sahip').get().cnt;
  if (count === 0) {
    seedDatabase();
  }
}

function seedDatabase() {
  db.exec('BEGIN TRANSACTION;');
  try {
    // 1. Sahip (sql/02_insert_data.sql + ekran görüntüsü örnek sahipleri)
    const insertSahip = db.prepare(
      'INSERT INTO Sahip (sahip_ID, ad, soyad, adres) VALUES (?, ?, ?, ?)'
    );
    const sahipler = [
      [1, 'Ahmet', 'Yılmaz', 'Kadıköy, İstanbul'],
      [2, 'Zeynep', 'Kaya', 'Çankaya, Ankara'],
      [3, 'Mehmet', 'Demir', 'Bornova, İzmir'],
      [4, 'Elif', 'Kaya', 'Nilüfer, Bursa'],
      [5, 'Can', 'Öztürk', 'Osmangazi, Bursa'],
      [6, 'Deniz', 'Arslan', 'Mudanya, Bursa'],
      [7, 'Bora', 'Yıldız', 'Beşiktaş, İstanbul'],
      [8, 'Ece', 'Aydın', 'Ataşehir, İstanbul'],
      [9, 'Seda', 'Şahin', 'Karşıyaka, İzmir'],
      [10, 'Mert', 'Aksoy', 'Yenimahalle, Ankara'],
      [11, 'Selin', 'Demir', 'Nilüfer, Bursa'],
      [12, 'Derya', 'Yılmaz', 'Bakırköy, İstanbul'],
      [13, 'Emre', 'Koç', 'Yıldırım, Bursa']
    ];
    for (const row of sahipler) insertSahip.run(...row);

    // 2. Sahip_Telefon (çok değerli nitelik)
    const insertTel = db.prepare(
      'INSERT INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (?, ?)'
    );
    const telefonlar = [
      [1, '0532 111 22 33'],
      [1, '0544 111 22 33'],
      [2, '0533 444 55 66'],
      [3, '0555 777 88 99'],
      [4, '0532 418 20 11'],
      [4, '0505 418 20 12'],
      [5, '0535 290 44 18'],
      [6, '0542 612 33 70'],
      [7, '0530 845 19 22'],
      [8, '0536 731 09 45'],
      [8, '0541 731 09 46'],
      [9, '0537 512 88 14'],
      [10, '0538 904 71 63'],
      [11, '0531 620 45 90'],
      [12, '0543 319 52 80'],
      [13, '0552 807 64 31']
    ];
    for (const row of telefonlar) insertTel.run(...row);

    // 3. Veteriner_Hekim (sql/02_insert_data.sql + uzmanlıklar)
    const insertVet = db.prepare(
      'INSERT INTO Veteriner_Hekim (vet_ID, ad, soyad, uzmanlik_alani, tel_no) VALUES (?, ?, ?, ?, ?)'
    );
    const hekimler = [
      [1, 'Burak', 'Öztürk', 'Cerrahi', '0530 999 88 77'],
      [2, 'Selin', 'Arslan', 'Dahiliye', '0535 666 55 44'],
      [3, 'Emre', 'Çelik', 'Ortopedi', '0542 333 22 11']
    ];
    for (const row of hekimler) insertVet.run(...row);

    // 4. Hayvan (sql/02_insert_data.sql 101-103 + ekran görüntüsü 1833-1842 + ek kayıtlar)
    const insertHayvan = db.prepare(
      'INSERT INTO Hayvan (hayvan_ID, ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const hayvanlar = [
      [101, 'Pamuk', 'Kedi', 'Tekir', 'Dişi', '2023-04-15', 1],
      [102, 'Karabaş', 'Köpek', 'Golden Retriever', 'Erkek', '2021-08-20', 2],
      [103, 'Limon', 'Kuş', 'Muhabbet kuşu', 'Erkek', '2024-01-10', 3],
      [1830, 'Tarçın', 'Kedi', 'Scottish Fold', 'Dişi', '2022-11-04', 1],
      [1831, 'Paşa', 'Köpek', 'Alman Çoban', 'Erkek', '2020-06-14', 2],
      [1832, 'Şeker', 'Kedi', 'Van Kedisi', 'Dişi', '2024-03-22', 3],
      [1833, 'Kömür', 'Kedi', 'Tekir', 'Erkek', '2025-01-28', 13],
      [1834, 'Boncuk', 'Kuş', 'Sultan papağanı', 'Dişi', '2022-05-19', 12],
      [1835, 'Misket', 'Kedi', 'British Shorthair', 'Dişi', '2023-12-02', 11],
      [1836, 'Atlas', 'Köpek', 'Labrador Retriever', 'Erkek', '2020-09-12', 10],
      [1837, 'Fındık', 'Tavşan', 'Hollanda lop', 'Erkek', '2024-03-23', 9],
      [1838, 'Pamuk', 'Kedi', 'Tekir', 'Dişi', '2023-06-05', 8],
      [1839, 'Karabaş', 'Köpek', 'Golden Retriever', 'Erkek', '2021-08-16', 7],
      [1840, 'Limon', 'Kuş', 'Muhabbet kuşu', 'Erkek', '2024-02-08', 6],
      [1841, 'Maya', 'Köpek', 'Melez', 'Dişi', '2022-07-24', 5],
      [1842, 'Zeytin', 'Kedi', 'Tekir', 'Dişi', '2025-04-14', 4]
    ];
    for (const row of hayvanlar) insertHayvan.run(...row);

    // 5. Ilac (sql/02_insert_data.sql + klinik ilaçları)
    const insertIlac = db.prepare(
      'INSERT INTO Ilac (ilac_ID, ad, tur, fiyat) VALUES (?, ?, ?, ?)'
    );
    const ilaclar = [
      [1, 'Amoklavin Vet', 'Antibiyotik', 250.0],
      [2, 'Meloxicam', 'Ağrı Kesici', 180.5],
      [3, 'Stronghold', 'Parazit Damlası', 420.0],
      [4, 'Otomax Damla', 'Kulak Damlası', 310.0],
      [5, 'Avivit Multivitamin', 'Vitamin Takviyesi', 145.0],
      [6, 'Drontal Plus', 'İç Parazit Tableti', 215.0]
    ];
    for (const row of ilaclar) insertIlac.run(...row);

    // 6. Asi (sql/02_insert_data.sql + yaygın klinik aşıları)
    const insertAsi = db.prepare(
      'INSERT INTO Asi (asi_ID, ad, gecerlilik_suresi) VALUES (?, ?, ?)'
    );
    const asilar = [
      [1, 'Kuduz Aşısı', '1 Yıl'],
      [2, 'Karma Aşı', '1 Yıl'],
      [3, 'Lösemi Aşısı', '2 Yıl'],
      [4, 'Bronşin (Bordetella)', '1 Yıl'],
      [5, 'İç-Dış Parazit Aşısı', '3 Ay']
    ];
    for (const row of asilar) insertAsi.run(...row);

    // 7. Muayene (sql/02_insert_data.sql + ekran görüntüsündeki Son 5 Muayene ve son muayene tarihleri)
    const insertMuayene = db.prepare(
      'INSERT INTO Muayene (hayvan_ID, vet_ID, muayene_tarihi, tani, notlar) VALUES (?, ?, ?, ?, ?)'
    );
    const muayeneler = [
      // sql/02_insert_data.sql kayıtları
      [101, 2, '2026-10-05', 'Üst solunum yolu enfeksiyonu', 'Ateş ölçüldü, antibiyotik başlandı.'],
      [102, 3, '2026-10-12', 'Sağ arka pati burkulması', 'Bandaj uygulandı, 1 hafta istirahat.'],
      [103, 1, '2026-11-01', 'Genel kontrol ve tüy dökümü', 'Vitamin takviyesi önerildi.'],
      // Ekran görüntüsü ile birebir uyumlu kayıtlar
      [1833, 2, '2026-11-24', 'İştahsızlık ve halsizlik', 'Kan tahlili yapıldı, destekleyici tedavi başlandı.'],
      [1834, 1, '2026-11-24', 'Gaga ve tırnak bakımı', 'Genel durumu iyi, vitamin önerildi.'],
      [1835, 2, '2026-11-25', 'Rutin yıllık kontrol', 'Kilo takibi yapıldı, sağlıklı.'],
      [1836, 3, '2026-11-25', 'Kalça eklemi kontrolü', 'Eklem destek takviyesi reçete edildi.'],
      [1837, 2, '2026-11-26', 'Diş uzaması kontrolü', 'Beslenme programı düzenlendi.'],
      [1841, 2, '2026-11-27', 'Dış kulak yolu iltihabı', 'Kulak temizliği yapıldı, damla başlandı.'],
      [1842, 2, '2026-11-28', 'Rutin kontrol', 'Aşı takvimi güncellendi, genel muayene temiz.'],
      [1838, 2, '2026-11-28', 'Üst solunum yolu enfeksiyonu', 'Ateş ölçüldü, antibiyotik başlandı.'],
      [1839, 3, '2026-11-29', 'Sağ arka pati burkulması', 'Bandaj uygulandı, 1 hafta istirahat.'],
      [1840, 1, '2026-11-29', 'Genel kontrol ve tüy dökümü', 'Vitamin takviyesi önerildi.']
    ];
    for (const row of muayeneler) insertMuayene.run(...row);

    // 8. Asi_Uygulama
    const insertAsiUyg = db.prepare(
      'INSERT INTO Asi_Uygulama (hayvan_ID, asi_ID, asilama_tarihi) VALUES (?, ?, ?)'
    );
    const asiUygulamalari = [
      [101, 2, '2026-09-15'],
      [102, 1, '2026-10-01'],
      [101, 3, '2026-11-10'],
      [1842, 2, '2026-11-28'],
      [1841, 1, '2026-11-20'],
      [1839, 4, '2026-11-18'],
      [1838, 3, '2026-11-22'],
      [1836, 1, '2026-11-25'],
      [1835, 5, '2026-11-26'],
      [1833, 2, '2026-11-24']
    ];
    for (const row of asiUygulamalari) insertAsiUyg.run(...row);

    // 9. Recete
    const insertRecete = db.prepare(
      'INSERT INTO Recete (hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const receteler = [
      [101, 2, 1, '2026-10-05', '2x1 (Sabah-Akşam)', 1],
      [102, 3, 2, '2026-10-12', '1x1 (Tok Karnına)', 2],
      [101, 2, 3, '2026-11-10', 'Tek Doz Enseye', 1],
      [1838, 2, 1, '2026-11-28', '2x1 (Sabah-Akşam)', 1],
      [1839, 3, 2, '2026-11-29', '1x1 (Tok Karnına)', 2],
      [1840, 1, 5, '2026-11-29', 'Suyuna 5 Damla', 1],
      [1841, 2, 4, '2026-11-27', '2x3 Damla Kulak İçi', 1],
      [1842, 2, 3, '2026-11-28', 'Tek Doz Enseye', 1],
      [1836, 3, 6, '2026-11-25', '1x1 Tablet', 2]
    ];
    for (const row of receteler) insertRecete.run(...row);

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function getNextId(table, idColumn) {
  const row = db.prepare(`SELECT COALESCE(MAX(${idColumn}), 0) AS maxId FROM ${table}`).get();
  return Number(row.maxId) + 1;
}
