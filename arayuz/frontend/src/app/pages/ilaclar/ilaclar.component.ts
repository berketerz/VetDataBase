import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { IlacItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import { formatTrCurrency, formatTrNumber } from '../../utils/format';

@Component({
  selector: 'app-ilaclar',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">İlaçlar</h1>

        <div class="toolbar-actions">
          <div class="search-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              placeholder="İlaç adı veya türü ile ara"
              [ngModel]="search()"
              (ngModelChange)="search.set($event); loadIlaclar()"
              aria-label="İlaç ara"
            />
          </div>

          <button type="button" class="btn-primary" (click)="openCreateModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>Yeni ilaç</span>
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-card-top">
          <span class="table-count-label">{{ formatNum(items().length) }} kayıtlı ilaç</span>
        </div>

        <div class="table-wrapper" tabindex="0" role="region" aria-label="İlaçlar tablosu">
          <table class="vet-table">
            <thead>
              <tr>
                <th>İLAÇ NO.</th>
                <th>İLAÇ ADI</th>
                <th>TÜR</th>
                <th>BİRİM FİYAT</th>
                <th>REÇETE SAYISI</th>
                <th aria-label="İşlemler"></th>
              </tr>
            </thead>
            <tbody>
              @for (item of pagedItems(); track item.ilac_ID) {
                <tr>
                  <td class="id-cell">#{{ item.ilac_ID }}</td>
                  <td>
                    <div class="entity-cell">
                      <span class="entity-avatar square" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M9 3h6"/><path d="M10 3v3l-3 3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9l-3-3V3"/><path d="M9 13h6"/>
                        </svg>
                      </span>
                      <div class="entity-name">{{ item.ad }}</div>
                    </div>
                  </td>
                  <td><span class="badge badge-kopek">{{ item.tur || 'Genel' }}</span></td>
                  <td class="price-cell">{{ formatMoney(item.fiyat) }}</td>
                  <td class="text-muted">{{ item.recete_sayisi ?? 0 }} reçete</td>
                  <td style="text-align: right;">
                    <div class="action-menu-wrap">
                      <button type="button" class="btn-icon" aria-label="İşlemler" (click)="toggleMenu(item.ilac_ID, $event)">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>
                        </svg>
                      </button>
                      @if (openMenuId() === item.ilac_ID) {
                        <div class="action-dropdown" (click)="$event.stopPropagation()">
                          <button type="button" (click)="openEditModal(item)">Düzenle</button>
                          <button type="button" class="danger" (click)="confirmDelete(item)">Kaydı sil</button>
                        </div>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-state">Kayıtlı ilaç bulunamadı.</td>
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
      [title]="editingId() ? 'İlaç Bilgilerini Düzenle' : 'Yeni İlaç Ekle'"
      (closed)="modalOpen.set(false)"
    >
      @if (formError()) {
        <div class="form-error">{{ formError() }}</div>
      }
      <form (ngSubmit)="saveIlac()">
        <div class="form-grid">
          <div class="form-field full">
            <label for="iAd">İlaç Adı *</label>
            <input id="iAd" name="ad" [(ngModel)]="form.ad" required placeholder="Örn: Amoklavin Vet" autofocus />
          </div>

          <div class="form-field">
            <label for="iTur">Türü</label>
            <input id="iTur" name="tur" [(ngModel)]="form.tur" placeholder="Örn: Antibiyotik, Ağrı Kesici" />
          </div>

          <div class="form-field">
            <label for="iFiyat">Birim Fiyat (₺) *</label>
            <input id="iFiyat" type="number" step="0.50" min="0" name="fiyat" [(ngModel)]="form.fiyat" required />
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-outline" (click)="modalOpen.set(false)">İptal</button>
          <button type="submit" class="btn-primary">
            {{ editingId() ? 'Güncelle' : 'İlacı Kaydet' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .price-cell {
      font-weight: 700;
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
export class IlaclarComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly items = signal<IlacItem[]>([]);
  readonly search = signal('');
  readonly error = signal('');
  readonly formError = signal('');
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly openMenuId = signal<number | null>(null);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);

  form = { ad: '', tur: '', fiyat: 0 };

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
    if (this.openMenuId() !== null) this.openMenuId.set(null);
  }

  ngOnInit(): void {
    this.loadIlaclar();
  }

  loadIlaclar(): void {
    this.api.getIlaclar(this.search()).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.currentPage.set(1);
        this.error.set('');
      },
      error: () => this.error.set('İlaçlar yüklenemedi.')
    });
  }

  toggleMenu(id: number, e: MouseEvent): void {
    e.stopPropagation();
    this.openMenuId.set(this.openMenuId() === id ? null : id);
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.form = { ad: '', tur: '', fiyat: 0 };
    this.modalOpen.set(true);
  }

  openEditModal(item: IlacItem): void {
    this.openMenuId.set(null);
    this.editingId.set(item.ilac_ID);
    this.formError.set('');
    this.form = { ad: item.ad, tur: item.tur || '', fiyat: item.fiyat };
    this.modalOpen.set(true);
  }

  saveIlac(): void {
    if (!this.form.ad.trim()) {
      this.formError.set('İlaç adı zorunludur.');
      return;
    }
    const editId = this.editingId();
    const req$ = editId ? this.api.updateIlac(editId, this.form) : this.api.createIlac(this.form);
    req$.subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.loadIlaclar();
      },
      error: (err) => this.formError.set(err?.error?.error || 'İlaç kaydedilemedi.')
    });
  }

  confirmDelete(item: IlacItem): void {
    this.openMenuId.set(null);
    if (!confirm(`${item.ad} adlı ilacı silmek istiyor musunuz?`)) return;
    this.api.deleteIlac(item.ilac_ID).subscribe({
      next: () => this.loadIlaclar(),
      error: (err) => this.error.set(err?.error?.error || 'Bu ilaç reçetelerde kullanıldığı için silinemedi.')
    });
  }
}
