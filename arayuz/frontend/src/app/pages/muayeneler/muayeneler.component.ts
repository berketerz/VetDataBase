import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { HayvanItem, MuayeneItem, VeterinerHekimItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import { formatShortTrDate, formatTrNumber, todayIso } from '../../utils/format';

@Component({
  selector: 'app-muayeneler',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">Muayeneler</h1>

        <div class="toolbar-actions">
          <div class="search-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              placeholder="Hayvan, hekim veya tanı ile ara"
              [ngModel]="search()"
              (ngModelChange)="search.set($event); loadMuayeneler()"
              aria-label="Muayene ara"
            />
          </div>

          <button
            type="button"
            class="btn-outline"
            [class.active]="showFilterBar() || selectedUzmanlik() !== 'Tümü'"
            (click)="showFilterBar.set(!showFilterBar())"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
            </svg>
            <span>Filtrele</span>
          </button>

          <button type="button" class="btn-primary" (click)="openCreateModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>Yeni muayene</span>
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-card-top">
          <span class="table-count-label">{{ formatNum(items().length) }} muayene kaydı</span>
        </div>

        @if (showFilterBar()) {
          <div class="filter-strip">
            <label>
              Uzmanlık alanı:
              <select [ngModel]="selectedUzmanlik()" (ngModelChange)="selectedUzmanlik.set($event); loadMuayeneler()">
                <option value="Tümü">Tümü</option>
                @for (u of uzmanliklar(); track u) {
                  <option [value]="u">{{ u }}</option>
                }
              </select>
            </label>
          </div>
        }

        <div class="table-wrapper" tabindex="0" role="region" aria-label="Muayeneler tablosu">
          <table class="vet-table">
            <thead>
              <tr>
                <th>TARİH</th>
                <th>HAYVAN</th>
                <th>VETERİNER HEKİM</th>
                <th>UZMANLIK</th>
                <th>TANI</th>
                <th>NOTLAR</th>
                <th aria-label="İşlemler"></th>
              </tr>
            </thead>
            <tbody>
              @for (m of pagedItems(); track rowKey(m)) {
                <tr>
                  <td class="id-cell">{{ formatDate(m.muayene_tarihi) }}</td>
                  <td>
                    <div class="entity-cell">
                      <span class="entity-avatar square" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                        </svg>
                      </span>
                      <div>
                        <div class="entity-name">{{ m.hayvan_ad }}</div>
                        <div class="entity-sub">{{ m.hayvan_tur }} · {{ m.hayvan_irk || 'Belirtilmedi' }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ m.vet_ad_soyad }}</td>
                  <td><span class="badge badge-brand">{{ m.uzmanlik_alani }}</span></td>
                  <td>{{ m.tani }}</td>
                  <td class="text-muted notes-cell">{{ m.notlar || '—' }}</td>
                  <td style="text-align: right;">
                    <div class="action-menu-wrap">
                      <button type="button" class="btn-icon" aria-label="İşlemler" (click)="toggleMenu(rowKey(m), $event)">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>
                        </svg>
                      </button>
                      @if (openMenuKey() === rowKey(m)) {
                        <div class="action-dropdown" (click)="$event.stopPropagation()">
                          <button type="button" (click)="openEditModal(m)">Düzenle</button>
                          <button type="button" class="danger" (click)="confirmDelete(m)">Kaydı sil</button>
                        </div>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="empty-state">Muayene kaydı bulunamadı.</td>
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
      [title]="editingKey() ? 'Muayene Kaydını Düzenle' : 'Yeni Muayene Kaydı'"
      (closed)="modalOpen.set(false)"
    >
      @if (formError()) {
        <div class="form-error">{{ formError() }}</div>
      }
      <form (ngSubmit)="saveMuayene()">
        <div class="form-grid">
          <div class="form-field">
            <label for="mHayvan">Hayvan *</label>
            <select id="mHayvan" name="hayvan_ID" [(ngModel)]="form.hayvan_ID" required>
              @for (h of hayvanlar(); track h.hayvan_ID) {
                <option [ngValue]="h.hayvan_ID">#{{ h.hayvan_ID }} {{ h.ad }} ({{ h.tur }})</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="mVet">Veteriner Hekim *</label>
            <select id="mVet" name="vet_ID" [(ngModel)]="form.vet_ID" required>
              @for (v of hekimler(); track v.vet_ID) {
                <option [ngValue]="v.vet_ID">{{ v.ad }} {{ v.soyad }} — {{ v.uzmanlik_alani }}</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label for="mTarih">Muayene Tarihi *</label>
            <input id="mTarih" type="date" name="muayene_tarihi" [(ngModel)]="form.muayene_tarihi" required />
          </div>

          <div class="form-field">
            <label for="mTani">Tanı *</label>
            <input id="mTani" name="tani" [(ngModel)]="form.tani" required placeholder="Örn: Rutin kontrol" />
          </div>

          <div class="form-field full">
            <label for="mNot">Klinik Notlar</label>
            <textarea id="mNot" rows="3" name="notlar" [(ngModel)]="form.notlar" placeholder="Muayene bulguları ve tedavi notları..."></textarea>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-outline" (click)="modalOpen.set(false)">İptal</button>
          <button type="submit" class="btn-primary">
            {{ editingKey() ? 'Güncelle' : 'Muayeneyi Kaydet' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .notes-cell {
      max-width: 260px;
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
export class MuayenelerComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly items = signal<MuayeneItem[]>([]);
  readonly hayvanlar = signal<HayvanItem[]>([]);
  readonly hekimler = signal<VeterinerHekimItem[]>([]);
  readonly search = signal('');
  readonly selectedUzmanlik = signal('Tümü');
  readonly showFilterBar = signal(false);
  readonly error = signal('');
  readonly formError = signal('');

  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly openMenuKey = signal<string | null>(null);
  readonly modalOpen = signal(false);
  readonly editingKey = signal<{ hayvan_ID: number; vet_ID: number; muayene_tarihi: string } | null>(null);

  form = {
    hayvan_ID: 0,
    vet_ID: 0,
    muayene_tarihi: todayIso(),
    tani: '',
    notlar: ''
  };

  formatDate = formatShortTrDate;
  formatNum = formatTrNumber;

  readonly uzmanliklar = computed(() =>
    Array.from(new Set(this.hekimler().map((h) => h.uzmanlik_alani).filter(Boolean)))
  );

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
    this.loadMuayeneler();
    this.api.getHayvanlar().subscribe({ next: (res) => this.hayvanlar.set(res.items) });
    this.api.getHekimler().subscribe({ next: (res) => this.hekimler.set(res.items) });
  }

  rowKey(m: MuayeneItem): string {
    return `${m.hayvan_ID}-${m.vet_ID}-${m.muayene_tarihi}`;
  }

  loadMuayeneler(): void {
    this.api.getMuayeneler(this.search(), this.selectedUzmanlik()).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.currentPage.set(1);
        this.error.set('');
      },
      error: () => this.error.set('Muayene kayıtları yüklenemedi.')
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
      muayene_tarihi: todayIso(),
      tani: '',
      notlar: ''
    };
    this.modalOpen.set(true);
  }

  openEditModal(m: MuayeneItem): void {
    this.openMenuKey.set(null);
    this.editingKey.set({
      hayvan_ID: m.hayvan_ID,
      vet_ID: m.vet_ID,
      muayene_tarihi: m.muayene_tarihi
    });
    this.formError.set('');
    this.form = {
      hayvan_ID: m.hayvan_ID,
      vet_ID: m.vet_ID,
      muayene_tarihi: m.muayene_tarihi,
      tani: m.tani || '',
      notlar: m.notlar || ''
    };
    this.modalOpen.set(true);
  }

  saveMuayene(): void {
    if (!this.form.hayvan_ID || !this.form.vet_ID || !this.form.muayene_tarihi) {
      this.formError.set('Hayvan, veteriner hekim ve tarih zorunludur.');
      return;
    }
    const old = this.editingKey();
    const onSuccess = () => {
      this.modalOpen.set(false);
      this.loadMuayeneler();
    };
    const onError = (err: { error?: { error?: string } }) => {
      this.formError.set(err?.error?.error || 'Muayene kaydedilemedi.');
    };

    if (old) {
      this.api
        .updateMuayene({
          old_hayvan_ID: old.hayvan_ID,
          old_vet_ID: old.vet_ID,
          old_muayene_tarihi: old.muayene_tarihi,
          ...this.form
        })
        .subscribe({ next: onSuccess, error: onError });
    } else {
      this.api.createMuayene(this.form).subscribe({ next: onSuccess, error: onError });
    }
  }

  confirmDelete(m: MuayeneItem): void {
    this.openMenuKey.set(null);
    if (!confirm(`${m.hayvan_ad} için ${formatShortTrDate(m.muayene_tarihi)} tarihli muayene kaydını silmek istiyor musunuz?`)) return;
    this.api.deleteMuayene(m.hayvan_ID, m.vet_ID, m.muayene_tarihi).subscribe({
      next: () => this.loadMuayeneler(),
      error: (err) => this.error.set(err?.error?.error || 'Kayıt silinemedi.')
    });
  }
}
