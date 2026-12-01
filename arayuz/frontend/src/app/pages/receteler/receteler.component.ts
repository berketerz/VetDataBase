import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { HayvanItem, IlacItem, ReceteItem, VeterinerHekimItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import { formatShortTrDate, formatTrCurrency, formatTrNumber, todayIso } from '../../utils/format';

@Component({
  selector: 'app-receteler',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">Reçeteler</h1>

        <div class="toolbar-actions">
          <div class="search-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              placeholder="Hayvan, hekim veya ilaç ile ara"
              [ngModel]="search()"
              (ngModelChange)="search.set($event); loadReceteler()"
              aria-label="Reçete ara"
            />
          </div>

          <button type="button" class="btn-primary" (click)="openCreateModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>Yeni reçete</span>
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-card-top">
          <span class="table-count-label">{{ formatNum(items().length) }} reçete kaydı</span>
        </div>

        <div class="table-wrapper" tabindex="0" role="region" aria-label="Reçeteler tablosu">
          <table class="vet-table">
            <thead>
              <tr>
                <th>REÇETE TARİHİ</th>
                <th>HAYVAN</th>
                <th>VETERİNER HEKİM</th>
                <th>İLAÇ</th>
                <th>DOZ</th>
                <th>MİKTAR</th>
                <th>TOPLAM TUTAR</th>
                <th aria-label="İşlemler"></th>
              </tr>
            </thead>
            <tbody>
              @for (r of pagedItems(); track rowKey(r)) {
                <tr>
                  <td class="id-cell">{{ formatDate(r.recete_tarihi) }}</td>
                  <td>
                    <div class="entity-name">{{ r.hayvan_ad }}</div>
                    <div class="entity-sub">{{ r.hayvan_tur }} · {{ r.hayvan_irk || 'Belirtilmedi' }}</div>
                  </td>
                  <td>{{ r.vet_ad_soyad }}</td>
                  <td>
                    <div class="entity-name">{{ r.ilac_ad }}</div>
                    <div class="entity-sub">{{ r.ilac_tur }}</div>
                  </td>
                  <td><span class="badge badge-diger">{{ r.doz || '—' }}</span></td>
                  <td>{{ r.miktar }} adet</td>
                  <td class="amount-cell">{{ formatMoney(r.toplam_tutar) }}</td>
                  <td style="text-align: right;">
                    <div class="action-menu-wrap">
                      <button type="button" class="btn-icon" aria-label="İşlemler" (click)="toggleMenu(rowKey(r), $event)">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>
                        </svg>
                      </button>
                      @if (openMenuKey() === rowKey(r)) {
                        <div class="action-dropdown" (click)="$event.stopPropagation()">
                          <button type="button" (click)="openEditModal(r)">Düzenle</button>
                          <button type="button" class="danger" (click)="confirmDelete(r)">Kaydı sil</button>
                        </div>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="empty-state">Reçete kaydı bulunamadı.</td>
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

    <app-modal-dialog
      [open]="modalOpen()"
      [title]="editingKey() ? 'Reçeteyi Düzenle' : 'Yeni Reçete Yaz'"
      (closed)="modalOpen.set(false)"
    >
      @if (formError()) {
        <div class="form-error">{{ formError() }}</div>
      }
      <form (ngSubmit)="saveRecete()">
        <div class="form-grid">
          <div class="form-field">
            <label for="rHayvan">Hayvan *</label>
            <select id="rHayvan" name="hayvan_ID" [(ngModel)]="form.hayvan_ID" required>
              @for (h of hayvanlar(); track h.hayvan_ID) {
                <option [ngValue]="h.hayvan_ID">#{{ h.hayvan_ID }} {{ h.ad }} ({{ h.tur }})</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="rVet">Veteriner Hekim *</label>
            <select id="rVet" name="vet_ID" [(ngModel)]="form.vet_ID" required>
              @for (v of hekimler(); track v.vet_ID) {
                <option [ngValue]="v.vet_ID">{{ v.ad }} {{ v.soyad }}</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="rIlac">İlaç *</label>
            <select id="rIlac" name="ilac_ID" [(ngModel)]="form.ilac_ID" required>
              @for (i of ilaclar(); track i.ilac_ID) {
                <option [ngValue]="i.ilac_ID">{{ i.ad }} ({{ formatMoney(i.fiyat) }})</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="rTarih">Reçete Tarihi *</label>
            <input id="rTarih" type="date" name="recete_tarihi" [(ngModel)]="form.recete_tarihi" required />
          </div>

          <div class="form-field">
            <label for="rDoz">Doz *</label>
            <input id="rDoz" name="doz" [(ngModel)]="form.doz" required placeholder="Örn: 2x1 (Sabah-Akşam)" />
          </div>

          <div class="form-field">
            <label for="rMiktar">Miktar *</label>
            <input id="rMiktar" type="number" min="1" name="miktar" [(ngModel)]="form.miktar" required />
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-outline" (click)="modalOpen.set(false)">İptal</button>
          <button type="submit" class="btn-primary">
            {{ editingKey() ? 'Güncelle' : 'Reçeteyi Kaydet' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .amount-cell {
      font-weight: 700;
      color: var(--text-primary);
      white-space: nowrap;
    }
    .page-size-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 20px;
      padding-top: 14px;
      border-top: 1px solid var(--border-color);
    }
  `]
})
export class RecetelerComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly items = signal<ReceteItem[]>([]);
  readonly hayvanlar = signal<HayvanItem[]>([]);
  readonly hekimler = signal<VeterinerHekimItem[]>([]);
  readonly ilaclar = signal<IlacItem[]>([]);
  readonly search = signal('');
  readonly error = signal('');
  readonly formError = signal('');

  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly openMenuKey = signal<string | null>(null);
  readonly modalOpen = signal(false);
  readonly editingKey = signal<{
    hayvan_ID: number;
    vet_ID: number;
    ilac_ID: number;
    recete_tarihi: string;
  } | null>(null);

  form = {
    hayvan_ID: 0,
    vet_ID: 0,
    ilac_ID: 0,
    recete_tarihi: todayIso(),
    doz: '',
    miktar: 1
  };

  formatDate = formatShortTrDate;
  formatMoney = formatTrCurrency;
  formatNum = formatTrNumber;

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

  @HostListener('document:click')
  closeMenus(): void {
    if (this.openMenuKey() !== null) this.openMenuKey.set(null);
  }

  ngOnInit(): void {
    this.loadReceteler();
    this.api.getHayvanlar().subscribe({ next: (res) => this.hayvanlar.set(res.items) });
    this.api.getHekimler().subscribe({ next: (res) => this.hekimler.set(res.items) });
    this.api.getIlaclar().subscribe({ next: (res) => this.ilaclar.set(res.items) });
  }

  rowKey(r: ReceteItem): string {
    return `${r.hayvan_ID}-${r.vet_ID}-${r.ilac_ID}-${r.recete_tarihi}`;
  }

  loadReceteler(): void {
    this.api.getReceteler(this.search()).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.currentPage.set(1);
        this.error.set('');
      },
      error: () => this.error.set('Reçeteler yüklenemedi.')
    });
  }

  toggleMenu(key: string, e: MouseEvent): void {
    e.stopPropagation();
    this.openMenuKey.set(this.openMenuKey() === key ? null : key);
  }

  openCreateModal(): void {
    this.editingKey.set(null);
    this.formError.set('');
    this.form = {
      hayvan_ID: this.hayvanlar()[0]?.hayvan_ID ?? 0,
      vet_ID: this.hekimler()[0]?.vet_ID ?? 0,
      ilac_ID: this.ilaclar()[0]?.ilac_ID ?? 0,
      recete_tarihi: todayIso(),
      doz: '',
      miktar: 1
    };
    this.modalOpen.set(true);
  }

  openEditModal(r: ReceteItem): void {
    this.openMenuKey.set(null);
    this.editingKey.set({
      hayvan_ID: r.hayvan_ID,
      vet_ID: r.vet_ID,
      ilac_ID: r.ilac_ID,
      recete_tarihi: r.recete_tarihi
    });
    this.formError.set('');
    this.form = {
      hayvan_ID: r.hayvan_ID,
      vet_ID: r.vet_ID,
      ilac_ID: r.ilac_ID,
      recete_tarihi: r.recete_tarihi,
      doz: r.doz || '',
      miktar: r.miktar
    };
    this.modalOpen.set(true);
  }

  saveRecete(): void {
    if (!this.form.hayvan_ID || !this.form.vet_ID || !this.form.ilac_ID || !this.form.recete_tarihi) {
      this.formError.set('Hayvan, hekim, ilaç ve tarih zorunludur.');
      return;
    }
    const old = this.editingKey();
    const onSuccess = () => {
      this.modalOpen.set(false);
      this.loadReceteler();
    };
    const onError = (err: { error?: { error?: string } }) => {
      this.formError.set(err?.error?.error || 'Reçete kaydedilemedi.');
    };

    if (old) {
      this.api
        .updateRecete({
          old_hayvan_ID: old.hayvan_ID,
          old_vet_ID: old.vet_ID,
          old_ilac_ID: old.ilac_ID,
          old_recete_tarihi: old.recete_tarihi,
          ...this.form
        })
        .subscribe({ next: onSuccess, error: onError });
    } else {
      this.api.createRecete(this.form).subscribe({ next: onSuccess, error: onError });
    }
  }

  confirmDelete(r: ReceteItem): void {
    this.openMenuKey.set(null);
    if (!confirm(`${r.hayvan_ad} için yazılan ${r.ilac_ad} reçetesini silmek istiyor musunuz?`)) return;
    this.api.deleteRecete(r.hayvan_ID, r.vet_ID, r.ilac_ID, r.recete_tarihi).subscribe({
      next: () => this.loadReceteler(),
      error: (err) => this.error.set(err?.error?.error || 'Kayıt silinemedi.')
    });
  }
}
