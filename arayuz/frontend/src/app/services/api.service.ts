import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AsiItem,
  AsiUygulamaItem,
  DashboardData,
  HayvanItem,
  IlacItem,
  ListResponse,
  MuayeneItem,
  ReceteItem,
  SahipItem,
  VeterinerHekimItem
} from '../models/vet.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3001/api';

  // Dashboard
  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.baseUrl}/dashboard`);
  }

  // Hayvanlar
  getHayvanlar(filters?: {
    search?: string;
    tur?: string;
    cinsiyet?: string;
    sortBy?: string;
    sortDir?: string;
  }): Observable<ListResponse<HayvanItem>> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.tur) params = params.set('tur', filters.tur);
    if (filters?.cinsiyet) params = params.set('cinsiyet', filters.cinsiyet);
    if (filters?.sortBy) params = params.set('sortBy', filters.sortBy);
    if (filters?.sortDir) params = params.set('sortDir', filters.sortDir);
    return this.http.get<ListResponse<HayvanItem>>(`${this.baseUrl}/hayvanlar`, { params });
  }

  createHayvan(payload: Partial<HayvanItem>): Observable<HayvanItem> {
    return this.http.post<HayvanItem>(`${this.baseUrl}/hayvanlar`, payload);
  }

  updateHayvan(id: number, payload: Partial<HayvanItem>): Observable<HayvanItem> {
    return this.http.put<HayvanItem>(`${this.baseUrl}/hayvanlar/${id}`, payload);
  }

  deleteHayvan(id: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/hayvanlar/${id}`);
  }

  // Hayvan Sahipleri
  getSahipler(search?: string): Observable<ListResponse<SahipItem>> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<ListResponse<SahipItem>>(`${this.baseUrl}/sahipler`, { params });
  }

  createSahip(payload: { ad: string; soyad: string; adres: string; telefonlar: string[] }): Observable<SahipItem> {
    return this.http.post<SahipItem>(`${this.baseUrl}/sahipler`, payload);
  }

  updateSahip(id: number, payload: { ad: string; soyad: string; adres: string; telefonlar: string[] }): Observable<SahipItem> {
    return this.http.put<SahipItem>(`${this.baseUrl}/sahipler/${id}`, payload);
  }

  deleteSahip(id: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/sahipler/${id}`);
  }

  // Veteriner Hekimler
  getHekimler(): Observable<ListResponse<VeterinerHekimItem>> {
    return this.http.get<ListResponse<VeterinerHekimItem>>(`${this.baseUrl}/hekimler`);
  }

  createHekim(payload: Partial<VeterinerHekimItem>): Observable<VeterinerHekimItem> {
    return this.http.post<VeterinerHekimItem>(`${this.baseUrl}/hekimler`, payload);
  }

  updateHekim(id: number, payload: Partial<VeterinerHekimItem>): Observable<VeterinerHekimItem> {
    return this.http.put<VeterinerHekimItem>(`${this.baseUrl}/hekimler/${id}`, payload);
  }

  deleteHekim(id: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/hekimler/${id}`);
  }

  // Muayeneler
  getMuayeneler(search?: string, uzmanlik?: string): Observable<ListResponse<MuayeneItem>> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (uzmanlik) params = params.set('uzmanlik', uzmanlik);
    return this.http.get<ListResponse<MuayeneItem>>(`${this.baseUrl}/muayeneler`, { params });
  }

  createMuayene(payload: Partial<MuayeneItem>): Observable<MuayeneItem> {
    return this.http.post<MuayeneItem>(`${this.baseUrl}/muayeneler`, payload);
  }

  updateMuayene(payload: {
    old_hayvan_ID: number;
    old_vet_ID: number;
    old_muayene_tarihi: string;
    hayvan_ID: number;
    vet_ID: number;
    muayene_tarihi: string;
    tani: string;
    notlar: string;
  }): Observable<{ updated: boolean }> {
    return this.http.put<{ updated: boolean }>(`${this.baseUrl}/muayeneler`, payload);
  }

  deleteMuayene(hayvan_ID: number, vet_ID: number, muayene_tarihi: string): Observable<{ deleted: boolean }> {
    const params = new HttpParams()
      .set('hayvan_ID', hayvan_ID)
      .set('vet_ID', vet_ID)
      .set('muayene_tarihi', muayene_tarihi);
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/muayeneler`, { params });
  }

  // Aşılar & Aşı Uygulamaları
  getAsilar(): Observable<ListResponse<AsiItem>> {
    return this.http.get<ListResponse<AsiItem>>(`${this.baseUrl}/asilar`);
  }

  createAsi(payload: Partial<AsiItem>): Observable<AsiItem> {
    return this.http.post<AsiItem>(`${this.baseUrl}/asilar`, payload);
  }

  updateAsi(id: number, payload: Partial<AsiItem>): Observable<AsiItem> {
    return this.http.put<AsiItem>(`${this.baseUrl}/asilar/${id}`, payload);
  }

  deleteAsi(id: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/asilar/${id}`);
  }

  getAsiUygulamalari(search?: string): Observable<ListResponse<AsiUygulamaItem>> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<ListResponse<AsiUygulamaItem>>(`${this.baseUrl}/asi-uygulamalari`, { params });
  }

  createAsiUygulama(payload: { hayvan_ID: number; asi_ID: number; asilama_tarihi: string }): Observable<AsiUygulamaItem> {
    return this.http.post<AsiUygulamaItem>(`${this.baseUrl}/asi-uygulamalari`, payload);
  }

  deleteAsiUygulama(hayvan_ID: number, asi_ID: number, asilama_tarihi: string): Observable<{ deleted: boolean }> {
    const params = new HttpParams()
      .set('hayvan_ID', hayvan_ID)
      .set('asi_ID', asi_ID)
      .set('asilama_tarihi', asilama_tarihi);
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/asi-uygulamalari`, { params });
  }

  // Reçeteler
  getReceteler(search?: string): Observable<ListResponse<ReceteItem>> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<ListResponse<ReceteItem>>(`${this.baseUrl}/receteler`, { params });
  }

  createRecete(payload: Partial<ReceteItem>): Observable<ReceteItem> {
    return this.http.post<ReceteItem>(`${this.baseUrl}/receteler`, payload);
  }

  updateRecete(payload: {
    old_hayvan_ID: number;
    old_vet_ID: number;
    old_ilac_ID: number;
    old_recete_tarihi: string;
    hayvan_ID: number;
    vet_ID: number;
    ilac_ID: number;
    recete_tarihi: string;
    doz: string;
    miktar: number;
  }): Observable<{ updated: boolean }> {
    return this.http.put<{ updated: boolean }>(`${this.baseUrl}/receteler`, payload);
  }

  deleteRecete(hayvan_ID: number, vet_ID: number, ilac_ID: number, recete_tarihi: string): Observable<{ deleted: boolean }> {
    const params = new HttpParams()
      .set('hayvan_ID', hayvan_ID)
      .set('vet_ID', vet_ID)
      .set('ilac_ID', ilac_ID)
      .set('recete_tarihi', recete_tarihi);
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/receteler`, { params });
  }

  // İlaçlar
  getIlaclar(search?: string, tur?: string): Observable<ListResponse<IlacItem>> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (tur) params = params.set('tur', tur);
    return this.http.get<ListResponse<IlacItem>>(`${this.baseUrl}/ilaclar`, { params });
  }

  createIlac(payload: Partial<IlacItem>): Observable<IlacItem> {
    return this.http.post<IlacItem>(`${this.baseUrl}/ilaclar`, payload);
  }

  updateIlac(id: number, payload: Partial<IlacItem>): Observable<IlacItem> {
    return this.http.put<IlacItem>(`${this.baseUrl}/ilaclar/${id}`, payload);
  }

  deleteIlac(id: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${this.baseUrl}/ilaclar/${id}`);
  }
}
