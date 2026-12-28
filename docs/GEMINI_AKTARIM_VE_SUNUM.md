# 🐾 VetDataBase — Mobil Gemini Aktarım & Sunum Çalışma Paketi

> **TELEFONDAN GEMINI'YE NASIL AKTARIRSIN?**
> 1. Bu dosyayı telefonundan indir veya içeriğini kopyala (Raw link aşağıda).
> 2. Mobil **Gemini** uygulamasında yeni sohbet aç, bu dosyayı ekle (veya yapıştır) ve şu mesajı yaz:
>
> **`"Yarın (29 Aralık) Veritabanı Yönetim Sistemleri (BMB3001) proje sunumum var. Bu dosya Veteriner Kliniği Yönetim Sistemi (VetDataBase) projemin tüm içeriği. Bu bağlama göre benimle 10 dakikalık sunum provası yap, anlamadığım yerleri sade anlat ve hocanın sorabileceği zor soruları tek tek sorup cevaplarımı puanla."`**

---

## 1. Proje Künyesi ve Senaryo

* **Üniversite / Ders:** Bursa Uludağ Üniversitesi — Bilgisayar Mühendisliği — BMB3001 Veritabanı Yönetim Sistemleri
* **Proje No & Adı:** No: 25 — Veteriner Kliniği Yönetim Sistemi (`VetDataBase`)
* **Sunum Tarihi & Süresi:** `29.12.2026` — **10 ± 5 dakika** (Hedef: ~10 dakika, 4 kişi × ~2,5 dakika)
* **GitHub Repo:** `https://github.com/berketerz/VetDataBase`
* **Ekip Üyeleri:**
  * `032490018` — Mehmet Berke Terzi
  * `032490036` — Oğuzhan Malkoç
  * `032490052` — Yağızhan Burak Yakar
  * `032490067` — Mehmet Oğuzhan Tanrıverdi

### Proje Senaryosu (Birebir Metin)
> Evcil hayvan sahiplerinin benzersiz bir kimlik numarası, adı, soyadı, adresi ve birden fazla telefon numarası vardır. Her hayvan sahibinin birden fazla evcil hayvanı olabilir. Evcil hayvanların benzersiz bir numarası, adı, türü, ırkı, cinsiyeti ve doğum tarihi bulunur. Veteriner hekimlerin benzersiz bir kimlik numarası, adı, soyadı, uzmanlık alanı ve telefon numarası vardır. Veteriner hekimler evcil hayvanları muayene eder. Her muayene için muayene tarihi, tanı ve notlar kaydedilir. Veteriner hekimler evcil hayvanlara ilaç reçete edebilir. Her ilacın benzersiz bir numarası, adı, türü ve birim fiyatı vardır. Reçete edilen her ilaç için reçete tarihi, doz ve miktar bilgisi kaydedilir. Evcil hayvanlara ayrıca aşı uygulanabilir. Her aşının benzersiz bir numarası, adı ve geçerlilik süresi vardır. Bir evcil hayvana uygulanan her aşı için aşılama tarihi kaydedilir.

---

## 2. Soru 1 — Varlık-İlişki (E-R) Diyagramı Özeti

### 5 Güçlü Varlık (Dikdörtgen) ve Nitelikleri (Elips)
1. **`sahip`**: **<u>sahip\_ID</u>** (PK), `ad`, `soyad`, `adres`, **`tel no`** *(Çok değerli nitelik — çift elips, çünkü bir sahibin birden fazla telefonu olabilir)*
2. **`hayvan`**: **<u>hayvan\_ID</u>** (PK), `ad`, `tür`, `ırk`, `cinsiyet`, `doğum tarihi`
3. **`vet hekim`**: **<u>vet\_ID</u>** (PK), `ad`, `soyad`, `uzmanlık alanı`, `tel no`
4. **`ilaç`**: **<u>ilaç\_ID</u>** (PK), `ad`, `tür`, `fiyat`
5. **`aşı`**: **<u>aşı\_ID</u>** (PK), `ad`, `geçerlilik süresi`

### 4 İlişki (Baklava) ve Kardinalite Oranları
1. **`sahip olmak`** (`sahip` **1 — N** `hayvan`): İkili (Binary) `1:N`. Bir sahibin birden fazla hayvanı olabilir; her hayvanın 1 sahibi vardır. İlişki niteliği yok.
2. **`muayene etmek`** (`vet hekim` **M — N** `hayvan`): İkili (Binary) `M:N`. İlişki nitelikleri: `muayene tarihi`, `tanı`, `notlar`.
3. **`aşı uygulamak`** (`hayvan` **N — M** `aşı`): İkili (Binary) `N:M`. İlişki niteliği: `aşılama tarihi`.
4. **`reçete yazmak`** (`vet hekim` **M — N** `hayvan` **— P** `ilaç`): **Üçlü (Ternary)** `M:N:P`. İlişki nitelikleri: `reçete tarihi`, `doz`, `miktar`.

### Türetilmiş Nitelik Savunması (Hoca Sorarsa!)
> *"Diyagramda neden ayrı türetilmiş nitelik elipsi yok / türetilmiş nitelik nedir?"*
* **Cevap:** Hayvanın **`yaş`** bilgisi `doğum tarihi`nden güncel tarih farkıyla; reçetedeki **`toplam tutar`** ise `miktar * birim fiyat` çarpımıyla **sorgu anında dinamik olarak türetilebilir**. Veri tutarsızlığı (redundancy/inconsistency) oluşturmamak için veritabanında fiziksel sütun olarak saklanmamıştır (hatta arayüzümüzdeki Reçeteler ekranında `ROUND(R.miktar * I.fiyat, 2)` ile SQL sorgusunda canlı hesaplanmaktadır).

---

## 3. Soru 2 — 7 Adımlı E-R'den İlişkisel Modele Dönüşüm (Mapping)

Elmasri & Navathe 7 Adımlı Algoritması:
* **Adım 1 (Güçlü Varlıklar):** Her güçlü varlık 1 tablo olur → `Sahip`, `Hayvan`, `Veteriner_Hekim`, `Ilac`, `Asi`. *(Çok değerli `tel no` bu adımda atlanır).*
* **Adım 2 (Zayıf Varlıklar):** Diyagramda zayıf varlık yok → atlanır.
* **Adım 3 (İkili 1:1 İlişki):** Diyagramda 1:1 ilişki yok → atlanır.
* **Adım 4 (İkili 1:N İlişki):** Yeni tablo açılmaz; **1** tarafının PK'sı **N** tarafına FK olarak gider → `sahip_ID (FK)` `Hayvan` tablosuna eklenir.
* **Adım 5 (İkili M:N İlişki):** Yeni ara tablo açılır; iki tarafın PK'ları FK + bileşik PK olur. Aynı hayvan farklı günlerde tekrar muayene/aşı olabileceğinden tarih de bileşik PK'ya katılır → `Muayene`, `Asi_Uygulama`.
* **Adım 6 (Çok Değerli Nitelikler):** Yeni tablo açılır; sahip PK'sı + çok değerli nitelik birlikte bileşik PK olur → `Sahip_Telefon`.
* **Adım 7 (Üçlü / n-ary İlişkiler):** Yeni tablo açılır; katılan 3 varlığın PK'ları FK olarak alınır + `recete_tarihi` ile birlikte 4'lü bileşik PK olur → `Recete`.

### Oluşan Nihai 9 Tablo
1. **Sahip** (<u>sahip\_ID</u>, ad, soyad, adres) — *[Adım 1]*
2. **Sahip_Telefon** (<u>sahip\_ID (FK), tel\_no</u>) — *[Adım 6]*
3. **Hayvan** (<u>hayvan\_ID</u>, ad, tur, irk, cinsiyet, dogum\_tarihi, sahip\_ID (FK)) — *[Adım 1, Adım 4]*
4. **Veteriner_Hekim** (<u>vet\_ID</u>, ad, soyad, uzmanlik\_alani, tel\_no) — *[Adım 1]*
5. **Ilac** (<u>ilac\_ID</u>, ad, tur, fiyat) — *[Adım 1]*
6. **Asi** (<u>asi\_ID</u>, ad, gecerlilik\_suresi) — *[Adım 1]*
7. **Muayene** (<u>hayvan\_ID (FK), vet\_ID (FK), muayene\_tarihi</u>, tani, notlar) — *[Adım 5]*
8. **Asi_Uygulama** (<u>hayvan\_ID (FK), asi\_ID (FK), asilama\_tarihi</u>) — *[Adım 5]*
9. **Recete** (<u>hayvan\_ID (FK), vet\_ID (FK), ilac\_ID (FK), recete\_tarihi</u>, doz, miktar) — *[Adım 7]*

### 9 Adet Yabancı Anahtar (FK → PK) Bağlantısı (Tamamı N:1)
* `Sahip_Telefon.sahip_ID` → `Sahip.sahip_ID`
* `Hayvan.sahip_ID` → `Sahip.sahip_ID`
* `Muayene.hayvan_ID` → `Hayvan.hayvan_ID` | `Muayene.vet_ID` → `Veteriner_Hekim.vet_ID`
* `Asi_Uygulama.hayvan_ID` → `Hayvan.hayvan_ID` | `Asi_Uygulama.asi_ID` → `Asi.asi_ID`
* `Recete.hayvan_ID` → `Hayvan.hayvan_ID` | `Recete.vet_ID` → `Veteriner_Hekim.vet_ID` | `Recete.ilac_ID` → `Ilac.ilac_ID`

---

## 4. Soru 3 — 1NF → 2NF → 3NF Normalizasyon (Akılda Kalıcı Özet)

### 3 Altın Kural
* **1NF (Atomiklik):** Tek hücrede tek değer olacak. Virgüllü liste (`0532..., 0544...`) veya `tel1, tel2` gibi tekrarlayan sütun olmayacak.
* **2NF (Kısmi Bağımlılık Yok):** Önce 1NF olacak + anahtar dışı her sütun, bileşik PK'nın sadece bir parçasına değil **tamamına** bağlı olacak. *(Not: Tek sütunlu PK'ya sahip 1NF tablolar otomatik 2NF'dir!)*
* **3NF (Geçişli Bağımlılık Yok):** Önce 2NF olacak + anahtar dışı bir sütun, anahtar dışı başka bir sütuna bağlı olmayacak (`PK → A → B` zinciri olmayacak).

### Rapordaki 5 Öncesi / Sonrası Dönüşüm Örneği
1. **Sahip & Telefon (0NF → 1NF → 2NF → 3NF):**
   * *0NF Bozuk:* Tek hücrede `"05321112233, 05441112233"` → Atomik değil!
   * *1NF Bozuk (Tek tabloda satır çoğaltırsak):* `(sahip_ID, tel_no)` PK olur ama `ad, soyad, adres` yalnız `sahip_ID`'ye bağlı kalır → **Kısmi Bağımlılık (2NF ihlali)** ve veri tekrarı!
   * *3NF Çözüm:* `Sahip` ve `Sahip_Telefon` olarak 2 tabloya bölünür.
2. **Hayvan & Sahip (2NF → 3NF):**
   * *2NF Bozuk:* `Hayvan` tablosunda `sahip_ID` yanında `sahip_ad`, `sahip_adres` tutulsaydı `hayvan_ID → sahip_ID → sahip_adres` şeklinde **Geçişli Bağımlılık (3NF ihlali)** oluşurdu.
   * *3NF Çözüm:* `sahip_ad`, `sahip_adres` çıkarılır; `Hayvan`da sadece `sahip_ID (FK)` kalır.
3. **Muayene & Veteriner_Hekim (1NF → 2NF → 3NF):**
   * *1NF Bozuk:* `Muayene` bileşik anahtarı `(hayvan_ID, vet_ID, muayene_tarihi)` iken `vet_ad`, `uzmanlik` burada tutulsaydı yalnız `vet_ID`'ye bağlı olacağı için **Kısmi Bağımlılık** doğardı.
   * *3NF Çözüm:* Hekim bilgileri `Veteriner_Hekim` tablosunda, sadece bileşik PK'ya tam bağlı `tani` ve `notlar` `Muayene`de kalır.
4. **Recete & Ilac (1NF → 2NF → 3NF):**
   * *1NF Bozuk:* `Recete` 4'lü bileşik anahtarında `ilac_ad`, `fiyat` tutulsaydı yalnız `ilac_ID`'ye bağlı olacağından **Kısmi Bağımlılık** olurdu.
   * *3NF Çözüm:* `Ilac` ayrı tablo, `Recete`de yalnızca `doz` ve `miktar` kalır.
5. **Asi_Uygulama & Asi (1NF → 2NF → 3NF):**
   * *1NF Bozuk:* `Asi_Uygulama` içinde `asi_ad` ve `gecerlilik_suresi` tutulsaydı yalnız `asi_ID`'ye bağlı olacağından **Kısmi Bağımlılık** olurdu.
   * *3NF Çözüm:* `Asi` ayrı tablo, `Asi_Uygulama`da yalnızca `(hayvan_ID, asi_ID, asilama_tarihi)` kalır.

---

## 5. Soru 4 & 5 — MS Access ve SQL Püf Noktaları

### MS Access'e Özgü Dikkat Edilen Sözdizimi (Hoca Sorarsa Artı Puan!)
* **Tarih Sabitleri:** MS Access SQL'de tarihler tek tırnakla değil **`#YYYY-AA-GG#`** (ör. `#2026-10-05#`) şeklinde yazılır.
* **Veri Tipleri:** Para birimi için `CURRENCY`, uzun not alanı için `LONGTEXT`, tarih için `DATETIME` kullanıldı.
* **Çoklu `INNER JOIN`:** MS Access birden fazla JOIN yaparken **parantez zorunluluğu** ister:
  `FROM (Muayene AS M INNER JOIN Hayvan AS H ON ...) INNER JOIN Veteriner_Hekim AS V ON ...`
* **Tablo Oluşturma & Veri Ekleme Sırası:** Foreign Key (`REFERENCES`) kısıtları yüzünden önce ana tablolar (`Sahip`, `Veteriner_Hekim`, `Ilac`, `Asi`), sonra bağımlı tablolar (`Sahip_Telefon`, `Hayvan`), en son ara tablolar (`Muayene`, `Asi_Uygulama`, `Recete`) oluşturulur ve doldurulur.

### Yazılan Sorgu Özeti (Soru 5)
* **3 SELECT:**
  1. `Hayvan` + `Sahip` `INNER JOIN` (Hayvan adı, türü ve sahibinin ad-soyadı)
  2. `Muayene` + `Hayvan` + `Veteriner_Hekim` çoklu `INNER JOIN` (Tarih, hayvan, hekim ve tanı)
  3. `Ilac` tablosunda `WHERE fiyat > 200 ORDER BY fiyat DESC` (200 TL üstü ilaçlar azalan sırada)
* **3 UPDATE:**
  1. `Sahip` ID=1 adresini `'Beşiktaş, İstanbul'` yapma
  2. `Ilac` `'Amoklavin Vet'` fiyatını `275.00` yapma
  3. `Muayene` (102, 3, `#2026-10-12#`) notlarını güncelleme
* **3 DELETE:**
  1. `Sahip_Telefon` (1, `'05441112233'`) eski telefonunu silme
  2. `Recete` (101, 2, 3, `#2026-11-10#`) reçetesini silme
  3. `Muayene` (103, 1, `#2026-11-01#`) kaydını silme

---

## 6. Soru 6 (Bonus +20 Puan) — Kullanıcı Arayüzü Mimarisi (`arayuz/`)

* **Frontend:** **Angular 19** (Standalone Components, Signals, Reactive Routing, native `<dialog>` modallar)
* **Backend:** **Node.js + Express 5** REST API (`http://localhost:3001/api`)
* **Veritabanı:** **SQLite** (Node v24 yerleşik `node:sqlite`, `PRAGMA foreign_keys = ON;`, birebir aynı 9 tabloluk 3NF şema — `arayuz/backend/data/vetdatabase.sqlite`)
* **7 Ekran + 2 Yardımcı Yönetim Modalı (Toplam 9 Tablonun Tamamı Yönetilir):**
  1. **Genel bakış:** 4 KPI kartı, Son 5 muayene tablosu, Tür dağılımı grafiği + alt çubuktan açılan **Veteriner Hekim Kadrosu** CRUD modalı.
  2. **Hayvanlar:** Canlı arama, Tür/Cinsiyet filtresi, çoklu sıralama, sayfalama (`10/20/50`) ve Ekle/Düzenle/Sil.
  3. **Hayvan sahipleri:** Çok değerli `Sahip_Telefon` yönetimi (bir sahibe dinamik olarak birden fazla telefon ekleme/çıkarma).
  4. **Muayeneler:** Uzmanlık alanı filtresi + bileşik anahtar CRUD.
  5. **Aşı uygulamaları:** Aşı uygulama geçmişi + **`Aşı tanımları`** butonuyla `Asi` kataloğu CRUD.
  6. **Reçeteler:** Üçlü ilişki CRUD + otomatik `miktar × birim_fiyat` toplam tutar hesaplama.
  7. **İlaçlar:** İlaç envanteri, fiyat güncelleme ve reçete kullanım sayısı.

---

## 7. 10 Dakikalık Sunum Akışı (4 Kişilik Örnek Plan)

| Süre | Konu | Önerilen Anlatım Odak Noktası |
| :--- | :--- | :--- |
| **0:00 – 1:30** | **1. Giriş, Senaryo & E-R Diyagramı** | Projenin amacı, 5 güçlü varlık, `tel no` çok değerli niteliği, `1:N`, `M:N` ve özellikle `reçete yazmak` **üçlü (M:N:P)** ilişkisi. |
| **1:30 – 4:00** | **2. 7 Adımlı Dönüşüm & 3NF Normalizasyon** | 7 adımdan hangi 5 adımın çalıştığı (Adım 2 ve 3 atlandı), 9 tablonun doğuşu; `Sahip_Telefon` (1NF), `Recete/Ilac` (2NF kısmi bağımlılık), `Hayvan/Sahip` (3NF geçişli bağımlılık) örnekleri. |
| **4:00 – 6:30** | **3. MS Access (.accdb) & SQL Sorguları** | `VetDataBase.accdb` içinde İlişkiler (Relationships) ekranını gösterme; `CREATE`, `INSERT`, parantezli `JOIN` içeren `SELECT`, `UPDATE` ve `DELETE` sorgularından 1-2 tanesini canlı çalıştırma. |
| **6:30 – 9:30** | **4. Bonus Kullanıcı Arayüzü Canlı Demo** | `Genel bakış` KPI ve grafik → `Hayvanlar`da filtreleme/arama → Yeni hayvan veya yeni muayene ekleme → `Genel bakış`ta sayının canlı arttığını gösterme → `Hayvan sahipleri`nde çoklu telefon gösterme. |
| **9:30 – 10:00** | **Kapanış & Soru-Cevap** | Kısa özet ve hocanın sorularını yanıtlama. |

---

## 8. Hocanın Sorabileceği 15 Kritik Soru ve Net Cevapları

1. **S: Neden `Sahip_Telefon` diye ayrı bir tablo açtınız? `Sahip` tablosuna `tel1`, `tel2` koysaydınız olmaz mıydı?**
   * **C:** `tel1, tel2` koymak hem 1NF'yi (tekrarlayan sütun grubu) bozar hem de bir sahibin 3. telefonu olduğunda şema değişikliği gerektirir, tek telefonu olanlarda ise gereksiz `NULL` değer biriktirir. Ayrı tablo (Adım 6) hem 1NF sağlar hem sınırsız telefon tutar.
2. **S: `Muayene` tablosunda neden `muayene_tarihi` de Birincil Anahtarın (PK) parçası?**
   * **C:** Sadece `(hayvan_ID, vet_ID)` PK olsaydı aynı veteriner hekim aynı hayvanı ömrü boyunca yalnızca **1 kez** muayene edebilirdi. `muayene_tarihi`'ni bileşik PK'ya dahil ederek aynı hekimin aynı hayvanı farklı günlerde tekrar muayene edebilmesini sağladık.
3. **S: Aynı mantıkla `Recete` tablosunda neden 4 sütunlu bileşik PK var?**
   * **C:** `reçete yazmak` üçlü (M:N:P) ilişkisi `hayvan_ID`, `vet_ID`, `ilac_ID` anahtarlarını getirir; aynı hekimin aynı hayvana farklı bir tarihte aynı ilacı tekrar reçete edebilmesi için `recete_tarihi` de bileşik anahtara dahil edilmiştir.
4. **S: Neden zayıf varlık (Adım 2) veya 1:1 ilişki (Adım 3) yok?**
   * **C:** Senaryodaki 5 varlığın tamamının kendi benzersiz kimlik numarası (`sahip_ID`, `hayvan_ID`, `vet_ID`, `ilac_ID`, `asi_ID`) vardır, yani hepsi bağımsız güçlü varlıktır. İlişkilerin hepsi `1:N`, `M:N` veya `M:N:P` olduğundan Adım 2 ve Adım 3 uygulanmamıştır.
5. **S: `sahip_ID`'yi neden `Hayvan` tablosuna koyduk da `hayvan_ID`'yi `Sahip` tablosuna koymadık?**
   * **C:** Adım 4 kuralı gereği 1:N ilişkide **1** tarafının PK'sı **N** tarafına FK gider. `hayvan_ID`'yi `Sahip` tablosuna koysaydık, birden fazla hayvanı olan sahip için aynı hücreye birden fazla ID yazmamız gerekir ve 1NF bozulurdu.
6. **S: 1NF, 2NF, 3NF arasındaki farkı tek cümlede özetle.**
   * **C:** 1NF atomikliği (hücrede tek değer), 2NF kısmi bağımlılığın giderilmesini (bileşik PK'nın tamamına bağımlılık), 3NF ise geçişli bağımlılığın giderilmesini (anahtar dışı sütunların birbirine bağlı olmamasını) garanti eder.
7. **S: Tek sütunlu PK'sı olan bir tablo (ör. `Hayvan`) 2NF'yi bozabilir mi?**
   * **C:** Hayır. Kısmi bağımlılık ancak **bileşik (en az 2 sütunlu) birincil anahtar** varsa oluşabilir. Tekil PK'lı 1NF tablolar otomatik olarak 2NF'dir; ama 3NF'yi (geçişli bağımlılıkla) bozabilirler.
8. **S: `Hayvan` tablosunda 3NF nasıl bozulabilirdi?**
   * **C:** `Hayvan` tablosunda `sahip_ID` yanında `sahip_adres` veya `sahip_ad` tutulsaydı `hayvan_ID → sahip_ID → sahip_adres` geçişli bağımlılığı oluşur ve 3NF bozulurdu. Biz sahip bilgilerini `Sahip` tablosunda ayırarak bunu önledik.
9. **S: Normalizasyon yapmazsak ne gibi anomaliler (hatalar) oluşur?**
   * **C:** 3 anomali: **Güncelleme anomalisi** (bir ilacın fiyatı değişince 50 reçete satırında tek tek değiştirmek gerekir), **Ekleme anomalisi** (hiç reçete edilmemiş yeni bir ilacı sisteme ekleyememek), **Silme anomalisi** (son reçeteyi silince ilacın tüm bilgisinin kaybolması).
10. **S: Türetilmiş nitelik nerede?**
    * **C:** Hayvanın `yaş`ı (`dogum_tarihi`'nden) ve reçetenin `toplam_tutar`ı (`miktar * fiyat`'tan) türetilmiş niteliklerdir; veri tekrarı olmaması için tablolarda saklanmayıp sorgu anında hesaplanır.
11. **S: Bir hayvan sahibini silmeye çalışırsam ve o sahibin kayıtlı hayvanı varsa veritabanı ne yapar?**
    * **C:** `Hayvan.sahip_ID → Sahip.sahip_ID` yabancı anahtarında **Referential Integrity (`ON DELETE RESTRICT`)** tanımlı olduğu için yetim (orphan) kayıt oluşmasını engeller ve silmeye izin vermez; önce hayvanların silinmesi veya başka sahibe aktarılması gerekir.
12. **S: Bir hayvanı silersek onun muayene ve aşı kayıtlarına ne olur?**
    * **C:** Arayüz veritabanımızda `Muayene`, `Asi_Uygulama` ve `Recete` tablolarında `Hayvan`a bağlı FK'lar `ON DELETE CASCADE` olarak ayarlandığından, hayvan kaydı silindiğinde ona bağlı geçmiş kayıtlar da tutarlı biçimde temizlenir.
13. **S: MS Access'te 3 tabloyu `INNER JOIN` ile birleştirirken neden parantez kullandınız?**
    * **C:** MS Access Jet/ACE SQL motoru ikiden fazla tablo birleştirirken `FROM (Tablo1 INNER JOIN Tablo2 ON ...) INNER JOIN Tablo3 ON ...` şeklinde parantezli gruplama zorunlu kılar; parantezsiz yazıldığında syntax hatası verir.
14. **S: Arayüzde neden Angular + Express + SQLite kullandınız?**
    * **C:** Modern 3 katmanlı mimari (Frontend: Angular 19, REST API: Express, Veritabanı: SQLite) kurduk. SQLite sıfır kurulumla (tek dosya) çalıştığı için sunumda herhangi bir bilgisayarda veritabanı servisi kurmadan anında ayağa kalkıyor ve `PRAGMA foreign_keys = ON` ile 9 tabloluk 3NF şemamızı birebir koruyor.
15. **S: Arayüzde `Veteriner_Hekim` ve `Asi` (aşı türleri) tablolarını nereden yönetiyoruz?**
    * **C:** Üst menüyü sade (7 sekme) tuttuk; `Veteriner_Hekim` tablosu `Genel bakış` altındaki *"Klinik kadrosu ve sahip kayıtları"* çubuğundan açılan modal ile, `Asi` kataloğu ise `Aşı uygulamaları` sayfasındaki *"Aşı tanımları"* butonuyla tam CRUD olarak yönetiliyor.
