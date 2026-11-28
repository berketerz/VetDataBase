-- ============================================================
-- SORU 5: SELECT, UPDATE ve DELETE Sorguları (Her Biri En Az 3 Adet)
-- ============================================================

-- ------------------------------------------------------------
-- A) SELECT SORGULARI (3 Adet)
-- ------------------------------------------------------------

-- SELECT 1: Hayvanların adını, türünü ve sahiplerinin ad-soyad bilgilerini listeleme
SELECT H.ad AS Hayvan_Adi, H.tur AS Tur, S.ad AS Sahip_Adi, S.soyad AS Sahip_Soyadi
FROM Hayvan AS H
INNER JOIN Sahip AS S ON H.sahip_ID = S.sahip_ID;

-- SELECT 2: Yapılan muayenelerde hangi veteriner hekimin hangi hayvana ne tanı koyduğunu listeleme
SELECT M.muayene_tarihi, H.ad AS Hayvan_Adi, V.ad AS Hekim_Adi, V.soyad AS Hekim_Soyadi, M.tani
FROM (Muayene AS M
INNER JOIN Hayvan AS H ON M.hayvan_ID = H.hayvan_ID)
INNER JOIN Veteriner_Hekim AS V ON M.vet_ID = V.vet_ID;

-- SELECT 3: Birim fiyatı 200 TL üzerinde olan ilaçları fiyatına göre azalan sırada listeleme
SELECT ilac_ID, ad, tur, fiyat
FROM Ilac
WHERE fiyat > 200
ORDER BY fiyat DESC;

-- ------------------------------------------------------------
-- B) UPDATE SORGULARI (3 Adet)
-- ------------------------------------------------------------

-- UPDATE 1: ID'si 1 olan hayvan sahibinin adresini güncelleme
UPDATE Sahip
SET adres = 'Beşiktaş, İstanbul'
WHERE sahip_ID = 1;

-- UPDATE 2: 'Amoklavin Vet' adlı ilacın birim fiyatını 275.00 TL olarak güncelleme
UPDATE Ilac
SET fiyat = 275.00
WHERE ad = 'Amoklavin Vet';

-- UPDATE 3: 102 numaralı hayvanın 12.10.2026 tarihli muayene notunu güncelleme
UPDATE Muayene
SET notlar = 'Bandaj çıkarıldı, iyileşme tamamlandı.'
WHERE hayvan_ID = 102 AND vet_ID = 3 AND muayene_tarihi = #2026-10-12#;

-- ------------------------------------------------------------
-- C) DELETE SORGULARI (3 Adet)
-- ------------------------------------------------------------

-- DELETE 1: 1 numaralı hayvan sahibinin eski telefon numaralarından birini silme
DELETE FROM Sahip_Telefon
WHERE sahip_ID = 1 AND tel_no = '05441112233';

-- DELETE 2: 101 numaralı hayvana 10.11.2026 tarihinde yazılan 3 numaralı ilaç reçetesini silme
DELETE FROM Recete
WHERE hayvan_ID = 101 AND vet_ID = 2 AND ilac_ID = 3 AND recete_tarihi = #2026-11-10#;

-- DELETE 3: 103 numaralı hayvanın 01.11.2026 tarihli muayene kaydını silme
DELETE FROM Muayene
WHERE hayvan_ID = 103 AND vet_ID = 1 AND muayene_tarihi = #2026-11-01#;
