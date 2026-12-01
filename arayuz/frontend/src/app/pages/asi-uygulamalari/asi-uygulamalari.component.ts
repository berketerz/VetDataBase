import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AsiItem, AsiUygulamaItem, HayvanItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import { formatShortTrDate, formatTrNumber, getTurBadgeClass, todayIso } from '../../utils/format';

@Component({
  selector: 'app-asi-uygulamalari',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">Aşı uygulamaları</h1>

        <div class="toolbar-actions">
          <div class="search-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              placeholder="Hayvan, sahip veya aşı adı ile ara"
              [ngModel]="search()"
              (ngModelChange)="search.set($event); loadUygulamalar()"
              aria-label="Aşı uygulaması ara"
            />
          </div>

          <button type="button" class="btn-outline" (click)="openAsiCatalog()">
            <span>Aşı tanımları ({{ asilar().length }})</span>
          </button>

          <button type="button" class="btn-primary" (click)="openCreateModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>Yeni aşı kaydı</span>
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-card-top">
          <span class="table-count-label">{{ formatNum(items().length) }} aşı uygulaması</span>
        </div>

        <div class="table-wrapper" tabindex="0" role="region" aria-label="Aşı uygulamaları tablosu">
          <table class="vet-table">
            <thead>
              <tr>
                <th>AŞILAMA TARİHİ</th>
                <th>HAYVAN</th>
                <th>TÜR</th>
                <th>HAYVAN SAHİBİ</th>
                <th>UYGULANAN AŞI</th>
                <th>GEÇERLİLİK SÜRESİ</th>
                <th aria-label="İşlemler"></th>
              </tr>
            </thead>
            <tbody>
              @for (row of pagedItems(); track row.hayvan_ID + '-' + row.asi_ID + '-' + row.asilama_tarihi) {
                <tr>
                  <td class="id-cell">{{ formatDate(row.asilama_tarihi) }}</td>
                  <td>
                    <div class="entity-cell">
                      <span class="entity-avatar square" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                          <path d="M20 6 9 17l-5-5"/>
                        </svg>
                      </span>
                      <div>
                        <div class="entity-name">{{ row.hayvan_ad }}</div>
                        <div class="entity-sub">{{ row.hayvan_irk || 'Belirtilmedi' }}</div>
                      </div>
                    </div>
                  </td>
                  <td><span [class]="turBadge(row.hayvan_tur)">{{ row.hayvan_tur }}</span></td>
                  <td>{{ row.sahip_ad_soyad }}</td>
                  <td><span class="entity-name">{{ row.asi_ad }}</span></td>
                  <td><span class="badge badge-kus">{{ row.gecerlilik_suresi }}</span></td>
                  <td style="text-align: right;">
                    <button type="button" class="mini-del-btn" (click)="confirmDelete(row)">Sil</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="empty-state">Aşı uygulama kaydı bulunamadı.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <label class="page-size-label">
            Sayfa başına
            <select class="page-size-select" [ngModel]="pageSize()" (ngModelChange)="pageSize.set(+$event); currentPage.set(1)">
              <option [ngValue]="10">10</option>
              <option [ngValue]="20">20</option>
              <option [ngValue]="50">50</option>
            </select>
          </label>
          <span>{{ pageRangeLabel() }}</span>
          <div class="pagination-btns">
            <button type="button" aria-label="Önceki sayfa" [disabled]="currentPage() <= 1" (click)="currentPage.set(currentPage() - 1)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" aria-label="Sonraki sayfa" [disabled]="currentPage() >= totalPages()" (click)="currentPage.set(currentPage() + 1)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Yeni Aşı Uygulaması Modalı -->
    <app-modal-dialog [open]="modalOpen()" title="Yeni Aşı Uygulaması Kaydet" (closed)="modalOpen.set(false)">
      @if (formError()) {
        <div class="form-error">{{ formError() }}</div>
      }
      <form (ngSubmit)="saveUygulama()">
        <div class="form-grid">
          <div class="form-field full">
            <label for="auHayvan">Hayvan *</label>
            <select id="auHayvan" name="hayvan_ID" [(ngModel)]="form.hayvan_ID" required>
              @for (h of hayvanlar(); track h.hayvan_ID) {
                <option [ngValue]="h.hayvan_ID">#{{ h.hayvan_ID }} {{ h.ad }} ({{ h.tur }} · {{ h.sahip_ad_soyad }})</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="auAsi">Aşı Türü *</label>
            <select id="auAsi" name="asi_ID" [(ngModel)]="form.asi_ID" required>
              @for (a of asilar(); track a.asi_ID) {
                <option [ngValue]="a.asi_ID">{{ a.ad }} ({{ a.gecerlilik_suresi }})</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="auTarih">Aşılama Tarihi *</label>
            <input id="auTarih" type="date" name="asilama_tarihi" [(ngModel)]="form.asilama_tarihi" required />
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-outline" (click)="modalOpen.set(false)">İptal</button>
          <button type="submit" class="btn-primary">Aşıyı Kaydet</button>
        </div>
      </form>
    </app-modal-dialog>

    <!-- Aşı Tanımları (Asi Tablosu) Yönetimi Modalı -->
    <app-modal-dialog [open]="catalogOpen()" title="Aşı Tanımları (Asi Tablosu)" [wide]="true" (closed)="catalogOpen.set(false)">
      @if (catalogError()) {
        <div class="form-error">{{ catalogError() }}</div>
      }

      <div class="catalog-table-box">
        <div class="table-wrapper" tabindex="0" role="region" aria-label="Aşı tanımları listesi">
          <table class="vet-table">
            <thead>
              <tr>
                <th>AŞI NO.</th>
                <th>AŞI ADI</th>
                <th>GEÇERLİLİK SÜRESİ</th>
                <th>UYGULAMA SAYISI</th>
                <th>İŞLEM</th>
              </tr>
            </thead>
            <tbody>
              @for (a of asilar(); track a.asi_ID) {
                <tr>
                  <td class="id-cell">#{{ a.asi_ID }}</td>
                  <td><span class="entity-name">{{ a.ad }}</span></td>
                  <td><span class="badge badge-kus">{{ a.gecerlilik_suresi }}</span></td>
                  <td class="text-muted">{{ a.uygulama_sayisi ?? 0 }} kayıt</td>
                  <td>
                    <div class="inline-actions">
                      <button type="button" class="mini-btn" (click)="editAsi(a)">Düzenle</button>
                      <button type="button" class="mini-del-btn" (click)="deleteAsi(a)">Sil</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <form (ngSubmit)="saveAsi()" class="catalog-form">
        <div class="form-grid">
          <div class="form-field">
            <label for="asiAd">Aşı Adı *</label>
            <input id="asiAd" name="asiAd" [(ngModel)]="asiForm.ad" required placeholder="Örn: Kuduz Aşısı" />
          </div>
          <div class="form-field">
            <label for="asiSure">Geçerlilik Süresi *</label>
            <input id="asiSure" name="asiSure" [(ngModel)]="asiForm.gecerlilik_suresi" required placeholder="Örn: 1 Yıl" />
          </div>
        </div>
        <div class="modal-actions">
          @if (editingAsiId()) {
            <button type="button" class="btn-outline" (click)="resetAsiForm()">Vazgeç</button>
          }
          <button type="submit" class="btn-primary">{{ editingAsiId() ? 'Aşıyı Güncelle' : '+ Yeni Aşı Tanımı Ekle' }}</button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .page-size-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .catalog-table-box {
      border: 1px solid var(--border-color);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 18px;
    }
    .inline-actions {
      display: inline-flex;
      gap: 6px;
    }
    .mini-btn {
      padding: 4px 10px;
      border-radius: 7px;
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-size: 12px;
      cursor: pointer;
    }
    .mini-del-btn {
      padding: 4px 10px;
      border-radius: 7px;
      border: 1px solid #fecaca;
      background: var(--bg-surface);
      color: var(--danger);
      font-size: 12px;
      cursor: pointer;
    }
    .mini-del-btn:hover {
      background: var(--danger-soft);
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid var(--border-color);
    }
  `]
})
export class AsiUygulamalariComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly items = signal<AsiUygulamaItem[]>([]);
  readonly asilar = signal<AsiItem[]>([]);
  readonly hayvanlar = signal<HayvanItem[]>([]);
  readonly search = signal('');
  readonly error = signal('');
  readonly formError = signal('');
  readonly catalogError = signal('');

  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly modalOpen = signal(false);
  readonly catalogOpen = signal(false);
  readonly editingAsiId = signal<number | null>(null);

  form = { hayvan_ID: 0, asi_ID: 0, asilama_tarihi: todayIso() };
  asiForm = { ad: '', gecerlilik_suresi: '1 Yıl' };

  formatDate = formatShortTrDate;
  formatNum = formatTrNumber;
  turBadge = getTurBadgeClass;

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.items().length / this.pageSize())));
  readonly pagedItems = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.items().slice(start, start + this.pageSize());
  });
  readonly pageRangeLabel = computed(() => {
    const total = this.items().length;
    if (total === 0) return '0 / 0';
    const start = (this.currentPage() - 1) * this.pageSize() + 1;
    const end = Math.min(total, start + this.pageSize() - 1);
    return `${start}–${end} / ${formatTrNumber(total)}`;
  });

  ngOnInit(): void {
    this.loadUygulamalar();
    this.loadAsilar();
    this.api.getHayvanlar().subscribe({ next: (res) => this.hayvanlar.set(res.items) });
  }

  loadUygulamalar(): void {
    this.api.getAsiUygulamalari(this.search()).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.currentPage.set(1);
        this.error.set('');
      },
      error: () => this.error.set('Aşı uygulamaları yüklenemedi.')
    });
  }

  loadAsilar(): void {
    this.api.getAsilar().subscribe({ next: (res) => this.asilar.set(res.items) });
  }

  openCreateModal(): void {
    this.formError.set('');
    this.form = {
      hayvan_ID: this.hayvanlar()[0]?.hayvan_ID ?? 0,
      asi_ID: this.asilar()[0]?.asi_ID ?? 0,
      asilama_tarihi: todayIso()
    };
    this.modalOpen.set(true);
  }

  saveUygulama(): void {
    if (!this.form.hayvan_ID || !this.form.asi_ID || !this.form.asilama_tarihi) {
      this.formError.set('Tüm alanlar zorunludur.');
      return;
    }
    this.api.createAsiUygulama(this.form).subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.loadUygulamalar();
        this.loadAsilar();
      },
      error: (err) => this.formError.set(err?.error?.error || 'Aşı uygulaması kaydedilemedi.')
    });
  }

  confirmDelete(row: AsiUygulamaItem): void {
    if (!confirm(`${row.hayvan_ad} — ${row.asi_ad} (${formatShortTrDate(row.asilama_tarihi)}) kaydını silmek istiyor musunuz?`)) return;
    this.api.deleteAsiUygulama(row.hayvan_ID, row.asi_ID, row.asilama_tarihi).subscribe({
      next: () => {
        this.loadUygulamalar();
        this.loadAsilar();
      },
      error: (err) => this.error.set(err?.error?.error || 'Kayıt silinemedi.')
    });
  }

  openAsiCatalog(): void {
    this.catalogError.set('');
    this.resetAsiForm();
    this.loadAsilar();
    this.catalogOpen.set(true);
  }

  editAsi(a: AsiItem): void {
    this.editingAsiId.set(a.asi_ID);
    this.asiForm = { ad: a.ad, gecerlilik_suresi: a.gecerlilik_suresi };
  }

  resetAsiForm(): void {
    this.editingAsiId.set(null);
    this.asiForm = { ad: '', gecerlilik_suresi: '1 Yıl' };
  }

  saveAsi(): void {
    if (!this.asiForm.ad.trim()) {
      this.catalogError.set('Aşı adı zorunludur.');
      return;
    }
    const id = this.editingAsiId();
    const req$ = id ? this.api.updateAsi(id, this.asiForm) : this.api.createAsi(this.asiForm);
    req$.subscribe({
      next: () => {
        this.resetAsiForm();
        this.loadAsilar();
        this.loadUygulamalar();
      },
      error: (err) => this.catalogError.set(err?.error?.error || 'Aşı tanımı kaydedilemedi.')
    });
  }

  deleteAsi(a: AsiItem): void {
    if (!confirm(`${a.ad} aşı tanımını silmek istiyor musunuz?`)) return;
    this.api.deleteAsi(a.asi_ID).subscribe({
      next: () => this.loadAsilar(),
      error: (err) => this.catalogError.set(err?.error?.error || 'Bu aşıya bağlı uygulama kayıtları olduğu için silinemedi.')
    });
  }
}
