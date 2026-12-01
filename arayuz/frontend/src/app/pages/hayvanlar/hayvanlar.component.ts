import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { HayvanItem, SahipItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import { formatShortTrDate, formatTrNumber, getTurBadgeClass } from '../../utils/format';

@Component({
  selector: 'app-hayvanlar',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">Hayvanlar</h1>

        <div class="toolbar-actions">
          <div class="search-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              placeholder="Hayvan adı veya kayıt no. ile ara"
              [ngModel]="search()"
              (ngModelChange)="onSearchChange($event)"
              aria-label="Hayvan adı veya kayıt numarası ile ara"
            />
          </div>

          <button
            type="button"
            class="btn-outline"
            [class.active]="showFilterBar() || selectedTur() !== 'Tümü' || selectedCinsiyet() !== 'Tümü'"
            (click)="showFilterBar.set(!showFilterBar())"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
            </svg>
            <span>Filtrele</span>
          </button>

          <button type="button" class="btn-outline" (click)="cycleSort()" [title]="sortTooltip()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>
            </svg>
            <span>Sırala</span>
          </button>

          <button type="button" class="btn-primary" (click)="openCreateModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>Yeni hayvan</span>
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-card-top">
          @if (selectedTur() !== 'Tümü' || selectedCinsiyet() !== 'Tümü' || sortBy() !== 'hayvan_ID' || sortDir() !== 'desc') {
            <div class="active-chips">
              @if (selectedTur() !== 'Tümü') {
                <span class="chip">Tür: {{ selectedTur() }}</span>
              }
              @if (selectedCinsiyet() !== 'Tümü') {
                <span class="chip">Cinsiyet: {{ selectedCinsiyet() }}</span>
              }
              <span class="chip">{{ sortTooltip() }}</span>
            </div>
          }
          <span class="table-count-label">{{ formatNum(items().length) }} kayıtlı hayvan</span>
        </div>

        @if (showFilterBar()) {
          <div class="filter-strip">
            <label>
              Tür:
              <select [ngModel]="selectedTur()" (ngModelChange)="selectedTur.set($event); loadHayvanlar()">
                <option value="Tümü">Tümü</option>
                <option value="Kedi">Kedi</option>
                <option value="Köpek">Köpek</option>
                <option value="Kuş">Kuş</option>
                <option value="Tavşan">Tavşan</option>
                <option value="Diğer">Diğer</option>
              </select>
            </label>

            <label>
              Cinsiyet:
              <select [ngModel]="selectedCinsiyet()" (ngModelChange)="selectedCinsiyet.set($event); loadHayvanlar()">
                <option value="Tümü">Tümü</option>
                <option value="Dişi">Dişi</option>
                <option value="Erkek">Erkek</option>
              </select>
            </label>

            <button type="button" class="clear-filter-btn" (click)="resetFilters()">Sıfırla</button>
          </div>
        }

        <div class="table-wrapper" tabindex="0" role="region" aria-label="Kayıtlı hayvanlar tablosu">
          <table class="vet-table">
            <thead>
              <tr>
                <th>KAYIT NO.</th>
                <th>HAYVAN / IRK</th>
                <th>TÜR</th>
                <th>CİNSİYET</th>
                <th>DOĞUM TARİHİ</th>
                <th>HAYVAN SAHİBİ</th>
                <th>SON MUAYENE</th>
                <th aria-label="İşlemler"></th>
              </tr>
            </thead>
            <tbody>
              @for (item of pagedItems(); track item.hayvan_ID) {
                <tr>
                  <td class="id-cell">#{{ item.hayvan_ID }}</td>
                  <td>
                    <div class="entity-cell">
                      <span class="entity-avatar" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="7.5" cy="9" r="1.9"/><circle cx="12" cy="6.8" r="2"/><circle cx="16.5" cy="9" r="1.9"/>
                          <path d="M12 11.2c-2.6 0-4.9 2.1-4.9 4.5 0 1.6 1.2 2.8 2.8 2.8.9 0 1.5-.3 2.1-.3s1.2.3 2.1.3c1.6 0 2.8-1.2 2.8-2.8 0-2.4-2.3-4.5-4.9-4.5Z"/>
                        </svg>
                      </span>
                      <div>
                        <div class="entity-name">{{ item.ad }}</div>
                        <div class="entity-sub">{{ item.irk || 'Belirtilmedi' }}</div>
                      </div>
                    </div>
                  </td>
                  <td><span [class]="turBadge(item.tur)">{{ item.tur }}</span></td>
                  <td>{{ item.cinsiyet || '—' }}</td>
                  <td>{{ formatDate(item.dogum_tarihi) }}</td>
                  <td>{{ item.sahip_ad_soyad }}</td>
                  <td class="text-muted">{{ formatDate(item.son_muayene) }}</td>
                  <td style="text-align: right;">
                    <div class="action-menu-wrap">
                      <button
                        type="button"
                        class="btn-icon"
                        [attr.aria-label]="item.ad + ' için işlemler'"
                        (click)="toggleMenu(item.hayvan_ID, $event)"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>
                        </svg>
                      </button>
                      @if (openMenuId() === item.hayvan_ID) {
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
                  <td colspan="8" class="empty-state">Arama kriterlerine uygun hayvan kaydı bulunamadı.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <label class="page-size-label">
            Sayfa başına
            <select class="page-size-select" [ngModel]="pageSize()" (ngModelChange)="onPageSizeChange(+$event)">
              <option [ngValue]="10">10</option>
              <option [ngValue]="20">20</option>
              <option [ngValue]="50">50</option>
            </select>
          </label>

          <span>{{ pageRangeLabel() }}</span>

          <div class="pagination-btns">
            <button type="button" aria-label="Önceki sayfa" [disabled]="currentPage() <= 1" (click)="prevPage()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="m15 18-6-6 6-6"/>
              </svg>
            </button>
            <button type="button" aria-label="Sonraki sayfa" [disabled]="currentPage() >= totalPages()" (click)="nextPage()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Yeni / Düzenle Hayvan Modalı -->
    <app-modal-dialog
      [open]="modalOpen()"
      [title]="editingId() ? 'Hayvan Kaydını Düzenle' : 'Yeni Hayvan Ekle'"
      (closed)="modalOpen.set(false)"
    >
      @if (formError()) {
        <div class="form-error">{{ formError() }}</div>
      }
      <form (ngSubmit)="saveHayvan()">
        <div class="form-grid">
          <div class="form-field">
            <label for="hAd">Hayvan Adı *</label>
            <input id="hAd" name="ad" [(ngModel)]="form.ad" required placeholder="Örn: Zeytin" autofocus />
          </div>

          <div class="form-field">
            <label for="hTur">Tür *</label>
            <select id="hTur" name="tur" [(ngModel)]="form.tur" required>
              <option value="Kedi">Kedi</option>
              <option value="Köpek">Köpek</option>
              <option value="Kuş">Kuş</option>
              <option value="Tavşan">Tavşan</option>
              <option value="Hamster">Hamster</option>
              <option value="Diğer">Diğer</option>
            </select>
          </div>

          <div class="form-field">
            <label for="hIrk">Irk</label>
            <input id="hIrk" name="irk" [(ngModel)]="form.irk" placeholder="Örn: Tekir, Golden Retriever" />
          </div>

          <div class="form-field">
            <label for="hCinsiyet">Cinsiyet</label>
            <select id="hCinsiyet" name="cinsiyet" [(ngModel)]="form.cinsiyet">
              <option value="Dişi">Dişi</option>
              <option value="Erkek">Erkek</option>
            </select>
          </div>

          <div class="form-field">
            <label for="hDogum">Doğum Tarihi</label>
            <input id="hDogum" type="date" name="dogum_tarihi" [(ngModel)]="form.dogum_tarihi" />
          </div>

          <div class="form-field">
            <label for="hSahip">Hayvan Sahibi *</label>
            <select id="hSahip" name="sahip_ID" [(ngModel)]="form.sahip_ID" required>
              @for (s of sahipler(); track s.sahip_ID) {
                <option [ngValue]="s.sahip_ID">{{ s.ad }} {{ s.soyad }} (#{{ s.sahip_ID }})</option>
              }
            </select>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-outline" (click)="modalOpen.set(false)">İptal</button>
          <button type="submit" class="btn-primary">
            {{ editingId() ? 'Değişiklikleri Kaydet' : 'Hayvanı Kaydet' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .active-chips {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .chip {
      font-size: 12px;
      padding: 3px 10px;
      border-radius: var(--radius-pill);
      background: var(--brand-soft);
      color: var(--brand);
      font-weight: 500;
    }

    .clear-filter-btn {
      border: none;
      background: transparent;
      color: var(--brand);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      padding: 4px 8px;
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
export class HayvanlarComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly items = signal<HayvanItem[]>([]);
  readonly sahipler = signal<SahipItem[]>([]);
  readonly error = signal('');
  readonly formError = signal('');

  readonly search = signal('');
  readonly selectedTur = signal('Tümü');
  readonly selectedCinsiyet = signal('Tümü');
  readonly showFilterBar = signal(false);
  readonly sortBy = signal<'hayvan_ID' | 'ad' | 'dogum_tarihi' | 'son_muayene'>('hayvan_ID');
  readonly sortDir = signal<'asc' | 'desc'>('desc');

  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly openMenuId = signal<number | null>(null);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);

  form = {
    ad: '',
    tur: 'Kedi',
    irk: '',
    cinsiyet: 'Dişi',
    dogum_tarihi: '',
    sahip_ID: 1
  };

  formatDate = formatShortTrDate;
  formatNum = formatTrNumber;
  turBadge = getTurBadgeClass;

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.items().length / this.pageSize()))
  );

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

  readonly sortTooltip = computed(() => {
    const labels: Record<string, string> = {
      hayvan_ID: 'Kayıt No',
      ad: 'Ad',
      dogum_tarihi: 'Doğum Tarihi',
      son_muayene: 'Son Muayene'
    };
    return `Sıralama: ${labels[this.sortBy()]} (${this.sortDir() === 'desc' ? 'Azalan' : 'Artan'})`;
  });

  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.openMenuId() !== null) {
      this.openMenuId.set(null);
    }
  }

  ngOnInit(): void {
    this.loadHayvanlar();
    this.api.getSahipler().subscribe({
      next: (res) => {
        this.sahipler.set(res.items);
        if (res.items.length > 0) this.form.sahip_ID = res.items[0].sahip_ID;
      }
    });
  }

  loadHayvanlar(): void {
    this.api
      .getHayvanlar({
        search: this.search(),
        tur: this.selectedTur(),
        cinsiyet: this.selectedCinsiyet(),
        sortBy: this.sortBy(),
        sortDir: this.sortDir()
      })
      .subscribe({
        next: (res) => {
          this.items.set(res.items);
          this.currentPage.set(1);
          this.error.set('');
        },
        error: () => this.error.set('Hayvan kayıtları yüklenemedi. Backend sunucusunun çalıştığından emin olun.')
      });
  }

  onSearchChange(val: string): void {
    this.search.set(val);
    this.loadHayvanlar();
  }

  cycleSort(): void {
    const order: Array<{ by: 'hayvan_ID' | 'ad' | 'dogum_tarihi' | 'son_muayene'; dir: 'asc' | 'desc' }> = [
      { by: 'hayvan_ID', dir: 'desc' },
      { by: 'hayvan_ID', dir: 'asc' },
      { by: 'ad', dir: 'asc' },
      { by: 'son_muayene', dir: 'desc' },
      { by: 'dogum_tarihi', dir: 'desc' }
    ];
    const idx = order.findIndex((o) => o.by === this.sortBy() && o.dir === this.sortDir());
    const next = order[(idx + 1) % order.length];
    this.sortBy.set(next.by);
    this.sortDir.set(next.dir);
    this.loadHayvanlar();
  }

  resetFilters(): void {
    this.search.set('');
    this.selectedTur.set('Tümü');
    this.selectedCinsiyet.set('Tümü');
    this.sortBy.set('hayvan_ID');
    this.sortDir.set('desc');
    this.loadHayvanlar();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  prevPage(): void {
    if (this.currentPage() > 1) this.currentPage.update((p) => p - 1);
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) this.currentPage.update((p) => p + 1);
  }

  toggleMenu(id: number, event: MouseEvent): void {
    event.stopPropagation();
    this.openMenuId.set(this.openMenuId() === id ? null : id);
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.form = {
      ad: '',
      tur: 'Kedi',
      irk: '',
      cinsiyet: 'Dişi',
      dogum_tarihi: '',
      sahip_ID: this.sahipler()[0]?.sahip_ID ?? 1
    };
    this.modalOpen.set(true);
  }

  openEditModal(item: HayvanItem): void {
    this.openMenuId.set(null);
    this.editingId.set(item.hayvan_ID);
    this.formError.set('');
    this.form = {
      ad: item.ad,
      tur: item.tur,
      irk: item.irk || '',
      cinsiyet: item.cinsiyet || 'Dişi',
      dogum_tarihi: item.dogum_tarihi || '',
      sahip_ID: item.sahip_ID
    };
    this.modalOpen.set(true);
  }

  saveHayvan(): void {
    if (!this.form.ad.trim()) {
      this.formError.set('Hayvan adı zorunludur.');
      return;
    }
    this.formError.set('');
    const editId = this.editingId();
    const req$ = editId
      ? this.api.updateHayvan(editId, this.form)
      : this.api.createHayvan(this.form);

    req$.subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.loadHayvanlar();
      },
      error: (err) => this.formError.set(err?.error?.error || 'Kayıt kaydedilemedi.')
    });
  }

  confirmDelete(item: HayvanItem): void {
    this.openMenuId.set(null);
    if (!confirm(`#${item.hayvan_ID} ${item.ad} kaydını ve bağlı muayene/reçete/aşı geçmişini silmek istiyor musunuz?`)) {
      return;
    }
    this.api.deleteHayvan(item.hayvan_ID).subscribe({
      next: () => this.loadHayvanlar(),
      error: (err) => this.error.set(err?.error?.error || 'Kayıt silinemedi.')
    });
  }
}
