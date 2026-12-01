export interface DashboardData {
  kpi: {
    kayitliHayvan: number;
    buAykiMuayene: number;
    buAykiAsi: number;
    buAykiRecete: number;
    veterinerHekim: number;
    hayvanSahibi: number;
    ilacSayisi: number;
    asiTuruSayisi: number;
  };
  sonMuayeneler: MuayeneItem[];
  turDagilimi: { tur: string; sayi: number; yuzde: number }[];
}

export interface HayvanItem {
  hayvan_ID: number;
  ad: string;
  tur: string;
  irk: string;
  cinsiyet: string;
  dogum_tarihi: string | null;
  sahip_ID: number;
  sahip_ad_soyad: string;
  son_muayene: string | null;
}

export interface SahipItem {
  sahip_ID: number;
  ad: string;
  soyad: string;
  adres: string;
  telefonlar: string[];
  hayvan_sayisi: number;
}

export interface VeterinerHekimItem {
  vet_ID: number;
  ad: string;
  soyad: string;
  uzmanlik_alani: string;
  tel_no: string;
  muayene_sayisi?: number;
  recete_sayisi?: number;
}

export interface MuayeneItem {
  hayvan_ID: number;
  vet_ID: number;
  muayene_tarihi: string;
  tani: string;
  notlar: string;
  hayvan_ad: string;
  hayvan_tur: string;
  hayvan_irk: string;
  vet_ad?: string;
  vet_soyad?: string;
  vet_ad_soyad?: string;
  uzmanlik_alani: string;
}

export interface AsiItem {
  asi_ID: number;
  ad: string;
  gecerlilik_suresi: string;
  uygulama_sayisi?: number;
}

export interface AsiUygulamaItem {
  hayvan_ID: number;
  asi_ID: number;
  asilama_tarihi: string;
  hayvan_ad: string;
  hayvan_tur: string;
  hayvan_irk: string;
  sahip_ad_soyad: string;
  asi_ad: string;
  gecerlilik_suresi: string;
}

export interface ReceteItem {
  hayvan_ID: number;
  vet_ID: number;
  ilac_ID: number;
  recete_tarihi: string;
  doz: string;
  miktar: number;
  hayvan_ad: string;
  hayvan_tur: string;
  hayvan_irk: string;
  vet_ad_soyad: string;
  ilac_ad: string;
  ilac_tur: string;
  birim_fiyat: number;
  toplam_tutar: number;
}

export interface IlacItem {
  ilac_ID: number;
  ad: string;
  tur: string;
  fiyat: number;
  recete_sayisi?: number;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
}
