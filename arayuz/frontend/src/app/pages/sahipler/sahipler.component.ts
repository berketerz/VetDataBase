import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { SahipItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import { formatTrNumber } from '../../utils/format';

@Component({
  selector: 'app-sahipler',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">Hayvan sahipleri</h1>

        <div class="toolbar-actions">
          <div class="search-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="search"
              placeholder="Ad, telefon veya adres ile ara"
              [ngModel]="search()"
              (ngModelChange)="search.set($event); loadSahipler()"
              aria-label="Hayvan sahibi ara"
            />
          </div>

          <button type="button" class="btn-primary" (click)="openCreateModal()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>Yeni sahip</span>
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-card-top">
          <span class="table-count-label">{{ formatNum(items().length) }} kayıtlı hayvan sahibi</span>
        </div>

        <div class="table-wrapper" tabindex="0" role="region" aria-label="Hayvan sahipleri tablosu">
          <table class="vet-table">
            <thead>
              <tr>
                <th>SAHİP NO.</th>
                <th>AD SOYAD</th>
                <th>TELEFON NUMARALARI</th>
                <th>ADRES</th>
                <th>KAYITLI HAYVAN</th>
                <th aria-label="İşlemler"></th>
              </tr>
            </thead>
            <tbody>
              @for (s of pagedItems(); track s.sahip_ID) {
                <tr>
                  <td class="id-cell">#{{ s.sahip_ID }}</td>
                  <td>
                    <div class="entity-cell">
                      <span class="entity-avatar" aria-hidden="true">
                        {{ (s.ad[0] || '') + (s.soyad[0] || '') }}
                      </span>
                      <div class="entity-name">{{ s.ad }} {{ s.soyad }}</div>
                    </div>
                  </td>
                  <td>
                    <div class="phone-badges">
                      @for (tel of s.telefonlar; track tel) {
                        <span class="badge badge-diger">{{ tel }}</span>
                      } @empty {
                        <span class="text-muted">—</span>
                      }
                    </div>
                  </td>
                  <td class="text-muted">{{ s.adres || '—' }}</td>
                  <td><span class="badge badge-brand">{{ s.hayvan_sayisi }} hayvan</span></td>
                  <td style="text-align: right;">
                    <div class="action-menu-wrap">
                      <button
                        type="button"
                        class="btn-icon"
                        [attr.aria-label]="s.ad + ' için işlemler'"
                        (click)="toggleMenu(s.sahip_ID, $event)"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/>
                        </svg>
                      </button>
                      @if (openMenuId() === s.sahip_ID) {
                        <div class="action-dropdown" (click)="$event.stopPropagation()">
                          <button type="button" (click)="openEditModal(s)">Düzenle</button>
                          <button type="button" class="danger" (click)="confirmDelete(s)">Kaydı sil</button>
                        </div>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-state">Hayvan sahibi kaydı bulunamadı.</td>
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
      [title]="editingId() ? 'Hayvan Sahibini Düzenle' : 'Yeni Hayvan Sahibi Ekle'"
      (closed)="modalOpen.set(false)"
    >
      @if (formError()) {
        <div class="form-error">{{ formError() }}</div>
      }
      <form (ngSubmit)="saveSahip()">
        <div class="form-grid">
          <div class="form-field">
            <label for="sAd">Ad *</label>
            <input id="sAd" name="ad" [(ngModel)]="form.ad" required placeholder="Örn: Elif" autofocus />
          </div>
          <div class="form-field">
            <label for="sSoyad">Soyad *</label>
            <input id="sSoyad" name="soyad" [(ngModel)]="form.soyad" required placeholder="Örn: Kaya" />
          </div>
          <div class="form-field full">
            <label for="sAdres">Adres</label>
            <input id="sAdres" name="adres" [(ngModel)]="form.adres" placeholder="İlçe, Şehir" />
          </div>
          <div class="form-field full">
            <label>Telefon Numaraları (Çok değerli nitelik — birden fazla eklenebilir)</label>
            <div class="phones-editor">
              @for (tel of form.telefonlar; track $index) {
                <div class="phone-row">
                  <input
                    [name]="'tel_' + $index"
                    [(ngModel)]="form.telefonlar[$index]"
                    placeholder="05XX XXX XX XX"
                  />
                  @if (form.telefonlar.length > 1) {
                    <button type="button" class="btn-outline remove-btn" (click)="removePhone($index)">Kaldır</button>
                  }
                </div>
              }
              <button type="button" class="btn-outline add-phone-btn" (click)="addPhone()">+ Başka telefon ekle</button>
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-outline" (click)="modalOpen.set(false)">İptal</button>
          <button type="submit" class="btn-primary">
            {{ editingId() ? 'Güncelle' : 'Sahibi Kaydet' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .phone-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .entity-avatar {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .phones-editor {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .phone-row {
      display: flex;
      gap: 8px;
    }
    .phone-row input {
      flex: 1;
    }
    .remove-btn {
      height: 38px;
      padding-inline: 12px;
    }
    .add-phone-btn {
      align-self: flex-start;
      height: 34px;
      font-size: 12.5px;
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
export class SahiplerComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly items = signal<SahipItem[]>([]);
  readonly search = signal('');
  readonly error = signal('');
  readonly formError = signal('');
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly openMenuId = signal<number | null>(null);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);

  form = {
    ad: '',
    soyad: '',
    adres: '',
    telefonlar: ['']
  };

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
    this.loadSahipler();
  }

  loadSahipler(): void {
    this.api.getSahipler(this.search()).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.currentPage.set(1);
        this.error.set('');
      },
      error: () => this.error.set('Hayvan sahipleri yüklenemedi.')
    });
  }

  toggleMenu(id: number, e: MouseEvent): void {
    e.stopPropagation();
    this.openMenuId.set(this.openMenuId() === id ? null : id);
  }

  openCreateModal(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.form = { ad: '', soyad: '', adres: '', telefonlar: [''] };
    this.modalOpen.set(true);
  }

  openEditModal(s: SahipItem): void {
    this.openMenuId.set(null);
    this.editingId.set(s.sahip_ID);
    this.formError.set('');
    this.form = {
      ad: s.ad,
      soyad: s.soyad,
      adres: s.adres || '',
      telefonlar: s.telefonlar.length > 0 ? [...s.telefonlar] : ['']
    };
    this.modalOpen.set(true);
  }

  addPhone(): void {
    this.form.telefonlar.push('');
  }

  removePhone(index: number): void {
    this.form.telefonlar.splice(index, 1);
  }

  saveSahip(): void {
    if (!this.form.ad.trim() || !this.form.soyad.trim()) {
      this.formError.set('Ad ve soyad alanları zorunludur.');
      return;
    }
    const payload = {
      ad: this.form.ad.trim(),
      soyad: this.form.soyad.trim(),
      adres: this.form.adres.trim(),
      telefonlar: this.form.telefonlar.map((t) => t.trim()).filter(Boolean)
    };
    const editId = this.editingId();
    const req$ = editId ? this.api.updateSahip(editId, payload) : this.api.createSahip(payload);
    req$.subscribe({
      next: () => {
        this.modalOpen.set(false);
        this.loadSahipler();
      },
      error: (err) => this.formError.set(err?.error?.error || 'Kayıt kaydedilemedi.')
    });
  }

  confirmDelete(s: SahipItem): void {
    this.openMenuId.set(null);
    if (!confirm(`${s.ad} ${s.soyad} adlı hayvan sahibini silmek istiyor musunuz?`)) return;
    this.api.deleteSahip(s.sahip_ID).subscribe({
      next: () => this.loadSahipler(),
      error: (err) => this.error.set(err?.error?.error || 'Kayıt silinemedi.')
    });
  }
}
