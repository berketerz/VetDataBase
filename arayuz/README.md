# VetDataBase — Kullanıcı Arayüzü (Angular + Express + SQLite)

Veteriner Kliniği Yönetim Sistemi (Proje No: 25) için geliştirilen web uygulaması.

## Mimari
* **Frontend (`arayuz/frontend`):** Angular 19 (Standalone Components, Signals, Reactive Routing)
* **Backend (`arayuz/backend`):** Node.js (Express 5 + yerleşik `node:sqlite`)
* **Veritabanı (`arayuz/backend/data/vetdatabase.sqlite`):** 9 tabloluk 3NF ilişkisel şema (`Sahip`, `Sahip_Telefon`, `Hayvan`, `Veteriner_Hekim`, `Ilac`, `Asi`, `Muayene`, `Asi_Uygulama`, `Recete`) — ilk çalıştırmada otomatik oluşturulur ve örnek verilerle doldurulur.

## Çalıştırma Talimatları

### 1. Backend API Sunucusunu Başlatma (Port `3001`)
```powershell
cd arayuz/backend
npm install
npm start
```
Sunucu `http://localhost:3001` adresinde başlar. *(Angular build çıktısı mevcutsa tek komutla doğrudan `http://localhost:3001` adresinden de arayüze erişilebilir.)*

### 2. Angular Frontend Uygulamasını Başlatma (Port `4200`)
Yeni bir terminalde:
```powershell
cd arayuz/frontend
npm install
npm start
```
Tarayıcıda **`http://localhost:4200`** adresini açabilirsiniz.

## Ekranlar
1. **Genel bakış:** 4 KPI özet kartı, son 5 muayene tablosu, tür dağılımı grafiği ve alt panelden erişilebilen **Veteriner Hekim Kadrosu** yönetimi.
2. **Hayvanlar:** Canlı arama, tür/cinsiyet filtreleme, sıralama, sayfalama ve ekle/düzenle/sil işlemleri.
3. **Hayvan sahipleri:** Çok değerli `Sahip_Telefon` desteği ile sahip ve birden fazla telefon numarası yönetimi.
4. **Muayeneler:** Veteriner hekim, hayvan, tarih, tanı ve klinik notların yönetimi + uzmanlık filtresi.
5. **Aşı uygulamaları:** Hayvanlara uygulanan aşıların takibi ve **Aşı tanımları (`Asi`)** kataloğu yönetimi.
6. **Reçeteler:** Üçlü ilişki (`Hayvan` + `Veteriner_Hekim` + `Ilac`), doz, miktar ve otomatik hesaplanan toplam tutar.
7. **İlaçlar:** Klinik ilaç envanteri ve birim fiyat yönetimi.
