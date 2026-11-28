-- ============================================================
-- SORU 4: MS Access INSERT INTO Komutları (Her Tabloya En Az 3 Satır)
-- Not: MS Access'te her INSERT komutu ayrı bir sorgu olarak çalıştırılır.
-- ============================================================

-- 1. Sahip Tablosu
INSERT INTO Sahip (sahip_ID, ad, soyad, adres) VALUES (1, 'Ahmet', 'Yılmaz', 'Kadıköy, İstanbul');
INSERT INTO Sahip (sahip_ID, ad, soyad, adres) VALUES (2, 'Zeynep', 'Kaya', 'Çankaya, Ankara');
INSERT INTO Sahip (sahip_ID, ad, soyad, adres) VALUES (3, 'Mehmet', 'Demir', 'Bornova, İzmir');

-- 2. Sahip_Telefon Tablosu
INSERT INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (1, '05321112233');
INSERT INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (1, '05441112233');
INSERT INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (2, '05334445566');
INSERT INTO Sahip_Telefon (sahip_ID, tel_no) VALUES (3, '05557778899');

-- 3. Hayvan Tablosu
INSERT INTO Hayvan (hayvan_ID, ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID) VALUES (101, 'Pamuk', 'Kedi', 'Tekir', 'Dişi', #2023-04-15#, 1);
INSERT INTO Hayvan (hayvan_ID, ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID) VALUES (102, 'Karabaş', 'Köpek', 'Golden Retriever', 'Erkek', #2021-08-20#, 2);
INSERT INTO Hayvan (hayvan_ID, ad, tur, irk, cinsiyet, dogum_tarihi, sahip_ID) VALUES (103, 'Limon', 'Kuş', 'Muhabbet Kuşu', 'Erkek', #2024-01-10#, 3);

-- 4. Veteriner_Hekim Tablosu
INSERT INTO Veteriner_Hekim (vet_ID, ad, soyad, uzmanlik_alani, tel_no) VALUES (1, 'Burak', 'Öztürk', 'Cerrahi', '05309998877');
INSERT INTO Veteriner_Hekim (vet_ID, ad, soyad, uzmanlik_alani, tel_no) VALUES (2, 'Selin', 'Arslan', 'Dahiliye', '05356665544');
INSERT INTO Veteriner_Hekim (vet_ID, ad, soyad, uzmanlik_alani, tel_no) VALUES (3, 'Emre', 'Çelik', 'Ortopedi', '05423332211');

-- 5. Ilac Tablosu
INSERT INTO Ilac (ilac_ID, ad, tur, fiyat) VALUES (1, 'Amoklavin Vet', 'Antibiyotik', 250.00);
INSERT INTO Ilac (ilac_ID, ad, tur, fiyat) VALUES (2, 'Meloxicam', 'Ağrı Kesici', 180.50);
INSERT INTO Ilac (ilac_ID, ad, tur, fiyat) VALUES (3, 'Stronghold', 'Parazit Damlası', 420.00);

-- 6. Asi Tablosu
INSERT INTO Asi (asi_ID, ad, gecerlilik_suresi) VALUES (1, 'Kuduz Aşısı', '1 Yıl');
INSERT INTO Asi (asi_ID, ad, gecerlilik_suresi) VALUES (2, 'Karma Aşı', '1 Yıl');
INSERT INTO Asi (asi_ID, ad, gecerlilik_suresi) VALUES (3, 'Lösemi Aşısı', '2 Yıl');

-- 7. Muayene Tablosu
INSERT INTO Muayene (hayvan_ID, vet_ID, muayene_tarihi, tani, notlar) VALUES (101, 2, #2026-10-05#, 'Üst Solunum Yolu Enfeksiyonu', 'Ateş ölçüldü, antibiyotik başlandı.');
INSERT INTO Muayene (hayvan_ID, vet_ID, muayene_tarihi, tani, notlar) VALUES (102, 3, #2026-10-12#, 'Sağ Arka Pati Burkulması', 'Bandaj uygulandı, 1 hafta istirahat.');
INSERT INTO Muayene (hayvan_ID, vet_ID, muayene_tarihi, tani, notlar) VALUES (103, 1, #2026-11-01#, 'Genel Kontrol ve Tüy Dökümü', 'Vitamin takviyesi önerildi.');

-- 8. Asi_Uygulama Tablosu
INSERT INTO Asi_Uygulama (hayvan_ID, asi_ID, asilama_tarihi) VALUES (101, 2, #2026-09-15#);
INSERT INTO Asi_Uygulama (hayvan_ID, asi_ID, asilama_tarihi) VALUES (102, 1, #2026-10-01#);
INSERT INTO Asi_Uygulama (hayvan_ID, asi_ID, asilama_tarihi) VALUES (101, 3, #2026-11-10#);

-- 9. Recete Tablosu
INSERT INTO Recete (hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar) VALUES (101, 2, 1, #2026-10-05#, '2x1 (Sabah-Akşam)', 1);
INSERT INTO Recete (hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar) VALUES (102, 3, 2, #2026-10-12#, '1x1 (Tok Karnına)', 2);
INSERT INTO Recete (hayvan_ID, vet_ID, ilac_ID, recete_tarihi, doz, miktar) VALUES (101, 2, 3, #2026-11-10#, 'Tek Doz Enseye', 1);
