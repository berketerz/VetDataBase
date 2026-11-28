# VetDataBase

**Proje No 25 — Veteriner Kliniği Yönetim Sistemi** 

---

## Ekip Üyeleri

| Öğrenci No | Ad Soyad |
| :--- | :--- |
| **032490018** | Mehmet Berke Terzi |
| **032490036** | Oğuzhan Malkoç |
| **032490052** | Yağızhan Burak Yakar |
| **032490067** | Mehmet Oğuzhan Tanrıverdi |

---

## Proje Senaryosu

> Evcil hayvan sahiplerinin benzersiz bir kimlik numarası, adı, soyadı, adresi ve birden fazla telefon numarası vardır. Her hayvan sahibinin birden fazla evcil hayvanı olabilir. Evcil hayvanların benzersiz bir numarası, adı, türü, ırkı, cinsiyeti ve doğum tarihi bulunur. Veteriner hekimlerin benzersiz bir kimlik numarası, adı, soyadı, uzmanlık alanı ve telefon numarası vardır. Veteriner hekimler evcil hayvanları muayene eder. Her muayene için muayene tarihi, tanı ve notlar kaydedilir. Veteriner hekimler evcil hayvanlara ilaç reçete edebilir. Her ilacın benzersiz bir numarası, adı, türü ve birim fiyatı vardır. Reçete edilen her ilaç için reçete tarihi, doz ve miktar bilgisi kaydedilir. Evcil hayvanlara ayrıca aşı uygulanabilir. Her aşının benzersiz bir numarası, adı ve geçerlilik süresi vardır. Bir evcil hayvana uygulanan her aşı için aşılama tarihi kaydedilir.

---

## 1. Varlık-İlişki (E-R) Diyagramı

![Veteriner Kliniği E-R Diyagramı](docs/er-diagram.svg)

### Diyagram Özeti
* **Güçlü Varlıklar (5 Adet):** `sahip`, `hayvan`, `vet hekim`, `ilaç`, `aşı`
* **Çok Değerli Nitelik:** `sahip` varlığına ait `tel no` (Bir hayvan sahibinin birden fazla telefon numarası olabilir)
* **İlişkiler ve Kardinaliteler:**
  * `sahip olmak` (`sahip` 1 — N `hayvan`)
  * `muayene etmek` (`vet hekim` M — N `hayvan`):(`muayene tarihi`, `tanı`, `notlar`)
  * `aşı uygulamak` (`hayvan` N — M `aşı`):(`aşılama tarihi`)
  * `reçete yazmak` (`vet hekim` M — N `hayvan` — P `ilaç`):(`reçete tarihi`, `doz`, `miktar`)

---

## 2. İlişkisel Veritabanı Şeması

### 7 Adımlı Dönüşüm Algoritması
* **Adım 1:** Güçlü Varlık Tiplerinin Dönüştürülmesi
* **Adım 2:** Zayıf Varlık Tiplerinin Dönüştürülmesi
* **Adım 3:** İkili (1:1) İlişki Tiplerinin Dönüştürülmesi
* **Adım 4:** İkili (1:N) İlişki Tiplerinin Dönüştürülmesi
* **Adım 5:** İkili (M:N) İlişki Tiplerinin Dönüştürülmesi
* **Adım 6:** Çok Değerli Niteliklerin Dönüştürülmesi
* **Adım 7:** Üçlü (n-ary) İlişki Tiplerinin Dönüştürülmesi

### Oluşan İlişkisel Tablolar

1. **Sahip** (<ins>sahip\_ID</ins>, ad, soyad, adres) &nbsp;&nbsp;&nbsp;— *[Adım 1]*
2. **Sahip_Telefon** (<ins>sahip\_ID (FK), tel\_no</ins>) &nbsp;&nbsp;&nbsp;— *[Adım 6]*
3. **Hayvan** (<ins>hayvan\_ID</ins>, ad, tur, irk, cinsiyet, dogum\_tarihi, sahip\_ID (FK)) &nbsp;&nbsp;&nbsp;— *[Adım 1, Adım 4]*
4. **Veteriner_Hekim** (<ins>vet\_ID</ins>, ad, soyad, uzmanlik\_alani, tel\_no) &nbsp;&nbsp;&nbsp;— *[Adım 1]*
5. **Ilac** (<ins>ilac\_ID</ins>, ad, tur, fiyat) &nbsp;&nbsp;&nbsp;— *[Adım 1]*
6. **Asi** (<ins>asi\_ID</ins>, ad, gecerlilik\_suresi) &nbsp;&nbsp;&nbsp;— *[Adım 1]*
7. **Muayene** (<ins>hayvan\_ID (FK), vet\_ID (FK), muayene\_tarihi</ins>, tani, notlar) &nbsp;&nbsp;&nbsp;— *[Adım 5]*
8. **Asi_Uygulama** (<ins>hayvan\_ID (FK), asi\_ID (FK), asilama\_tarihi</ins>) &nbsp;&nbsp;&nbsp;— *[Adım 5]*
9. **Recete** (<ins>hayvan\_ID (FK), vet\_ID (FK), ilac\_ID (FK), recete\_tarihi</ins>, doz, miktar) &nbsp;&nbsp;&nbsp;— *[Adım 7]*

---

## 3. Normalizasyon (1NF → 2NF → 3NF)

### 1NF (Birinci Normal Form)
* **Koşul:** Her hücre tek (atomik) değer içermeli, çok değerli nitelik bulunmamalıdır.
* **Geçiş (0NF → 1NF):** `Sahip` tablosundaki çok değerli `tel_no` niteliği ayrı bir tabloya ayrıştırılmıştır:
  * **Sahip** (<ins>sahip\_ID</ins>, ad, soyad, adres)
  * **Sahip_Telefon** (<ins>sahip\_ID (FK), tel\_no</ins>)

### 2NF (İkinci Normal Form)
* **Koşul:** 1NF sağlanmalı ve anahtar olmayan nitelikler bileşik anahtarın tamamına tam bağımlı olmalıdır *(Kısmi bağımlılık olmamalıdır)*.
* **Geçiş (1NF → 2NF):** Tekil anahtarlı tablolar (`Sahip`, `Hayvan`, `Veteriner_Hekim`, `Ilac`, `Asi`) doğrudan 2NF'dir. Bileşik anahtarlı `Muayene`, `Asi_Uygulama` ve `Recete` tablolarında ise ilaç adı/fiyatı gibi tek bir anahtar parçasına bağlı nitelikler ayrı tablolarda (`Ilac`, `Asi`) tutularak kısmi bağımlılık önlenmiştir:
  * **Ilac** (<ins>ilac\_ID</ins>, ad, tur, fiyat)
  * **Recete** (<ins>hayvan\_ID (FK), vet\_ID (FK), ilac\_ID (FK), recete\_tarihi</ins>, doz, miktar)

### 3NF (Üçüncü Normal Form)
* **Koşul:** 2NF sağlanmalı ve anahtar olmayan hiçbir nitelik başka bir anahtar olmayan niteliğe bağımlı olmamalıdır *(Geçişli bağımlılık olmamalıdır)*.
* **Geçiş (2NF → 3NF):** `Hayvan` tablosunda sahibinin adı ve adresi gibi `sahip_ID` üzerinden geçişli bağımlılık (`hayvan_ID → sahip_ID → adres`) yaratacak alanlar tutulmamış, yalnızca `sahip_ID (FK)` referansı bırakılarak tüm tablolar 3NF'ye ulaştırılmıştır:
  * **Sahip** (<ins>sahip\_ID</ins>, ad, soyad, adres)
  * **Hayvan** (<ins>hayvan\_ID</ins>, ad, tur, irk, cinsiyet, dogum\_tarihi, sahip\_ID (FK))

---

## 4. MS Access Tablo Oluşturma (`CREATE`) ve Veri Ekleme (`INSERT`)

### Tabloların Oluşturulması (`CREATE TABLE`)

```sql
CREATE TABLE Sahip (
    sahip_ID INT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    soyad VARCHAR(50) NOT NULL,
    adres VARCHAR(255)
);

CREATE TABLE Sahip_Telefon (
    sahip_ID INT NOT NULL,
    tel_no VARCHAR(20) NOT NULL,
    CONSTRAINT PK_Sahip_Telefon PRIMARY KEY (sahip_ID, tel_no),
    CONSTRAINT FK_Telefon_Sahip FOREIGN KEY (sahip_ID) REFERENCES Sahip(sahip_ID)
);

CREATE TABLE Hayvan (
    hayvan_ID INT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    tur VARCHAR(50) NOT NULL,
    irk VARCHAR(50),
    cinsiyet VARCHAR(10),
    dogum_tarihi DATETIME,
    sahip_ID INT NOT NULL,
    CONSTRAINT FK_Hayvan_Sahip FOREIGN KEY (sahip_ID) REFERENCES Sahip(sahip_ID)
);

CREATE TABLE Veteriner_Hekim (
    vet_ID INT PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    soyad VARCHAR(50) NOT NULL,
    uzmanlik_alani VARCHAR(100),
    tel_no VARCHAR(20)
);

CREATE TABLE Ilac (
    ilac_ID INT PRIMARY KEY,
    ad VARCHAR(100) NOT NULL,
    tur VARCHAR(50),
    fiyat CURRENCY
);

CREATE TABLE Asi (
    asi_ID INT PRIMARY KEY,
    ad VARCHAR(100) NOT NULL,
    gecerlilik_suresi VARCHAR(50)
);

CREATE TABLE Muayene (
    hayvan_ID INT NOT NULL,
    vet_ID INT NOT NULL,
    muayene_tarihi DATETIME NOT NULL,
    tani VARCHAR(255),
    notlar LONGTEXT,
    CONSTRAINT PK_Muayene PRIMARY KEY (hayvan_ID, vet_ID, muayene_tarihi),
    CONSTRAINT FK_Muayene_Hayvan FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID),
    CONSTRAINT FK_Muayene_Vet FOREIGN KEY (vet_ID) REFERENCES Veteriner_Hekim(vet_ID)
);

CREATE TABLE Asi_Uygulama (
    hayvan_ID INT NOT NULL,
    asi_ID INT NOT NULL,
    asilama_tarihi DATETIME NOT NULL,
    CONSTRAINT PK_Asi_Uygulama PRIMARY KEY (hayvan_ID, asi_ID, asilama_tarihi),
    CONSTRAINT FK_AsiUyg_Hayvan FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID),
    CONSTRAINT FK_AsiUyg_Asi FOREIGN KEY (asi_ID) REFERENCES Asi(asi_ID)
);

CREATE TABLE Recete (
    hayvan_ID INT NOT NULL,
    vet_ID INT NOT NULL,
    ilac_ID INT NOT NULL,
    recete_tarihi DATETIME NOT NULL,
    doz VARCHAR(50),
    miktar INT,
    CONSTRAINT PK_Recete PRIMARY KEY (hayvan_ID, vet_ID, ilac_ID, recete_tarihi),
    CONSTRAINT FK_Recete_Hayvan FOREIGN KEY (hayvan_ID) REFERENCES Hayvan(hayvan_ID),
    CONSTRAINT FK_Recete_Vet FOREIGN KEY (vet_ID) REFERENCES Veteriner_Hekim(vet_ID),
    CONSTRAINT FK_Recete_Ilac FOREIGN KEY (ilac_ID) REFERENCES Ilac(ilac_ID)
);
```

### Veri Ekleme (`INSERT INTO` — Her Tabloya 3 Satır)

```sql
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
```

---

## 5. SQL Sorguları (`SELECT`, `UPDATE`, `DELETE`)

### `SELECT` Sorguları (3 Adet)
```sql
-- 1. Hayvanların adını, türünü ve sahiplerinin ad-soyad bilgilerini listeleme
SELECT H.ad AS Hayvan_Adi, H.tur AS Tur, S.ad AS Sahip_Adi, S.soyad AS Sahip_Soyadi
FROM Hayvan AS H
INNER JOIN Sahip AS S ON H.sahip_ID = S.sahip_ID;

-- 2. Yapılan muayenelerde hangi veteriner hekimin hangi hayvana ne tanı koyduğunu listeleme
SELECT M.muayene_tarihi, H.ad AS Hayvan_Adi, V.ad AS Hekim_Adi, V.soyad AS Hekim_Soyadi, M.tani
FROM (Muayene AS M
INNER JOIN Hayvan AS H ON M.hayvan_ID = H.hayvan_ID)
INNER JOIN Veteriner_Hekim AS V ON M.vet_ID = V.vet_ID;

-- 3. Birim fiyatı 200 TL üzerinde olan ilaçları fiyatına göre azalan sırada listeleme
SELECT ilac_ID, ad, tur, fiyat
FROM Ilac
WHERE fiyat > 200
ORDER BY fiyat DESC;
```

### `UPDATE` Sorguları (3 Adet)
```sql
-- 1. ID'si 1 olan hayvan sahibinin adresini güncelleme
UPDATE Sahip
SET adres = 'Beşiktaş, İstanbul'
WHERE sahip_ID = 1;

-- 2. 'Amoklavin Vet' adlı ilacın birim fiyatını 275.00 TL olarak güncelleme
UPDATE Ilac
SET fiyat = 275.00
WHERE ad = 'Amoklavin Vet';

-- 3. 102 numaralı hayvanın 12.10.2026 tarihli muayene notunu güncelleme
UPDATE Muayene
SET notlar = 'Bandaj çıkarıldı, iyileşme tamamlandı.'
WHERE hayvan_ID = 102 AND vet_ID = 3 AND muayene_tarihi = #2026-10-12#;
```

### `DELETE` Sorguları (3 Adet)
```sql
-- 1. 1 numaralı hayvan sahibinin eski telefon numaralarından birini silme
DELETE FROM Sahip_Telefon
WHERE sahip_ID = 1 AND tel_no = '05441112233';

-- 2. 101 numaralı hayvana 10.11.2026 tarihinde yazılan 3 numaralı ilaç reçetesini silme
DELETE FROM Recete
WHERE hayvan_ID = 101 AND vet_ID = 2 AND ilac_ID = 3 AND recete_tarihi = #2026-11-10#;

-- 3. 103 numaralı hayvanın 01.11.2026 tarihli muayene kaydını silme
DELETE FROM Muayene
WHERE hayvan_ID = 103 AND vet_ID = 1 AND muayene_tarihi = #2026-11-01#;
```


