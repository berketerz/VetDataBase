import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { DashboardData, VeterinerHekimItem } from '../../models/vet.models';
import { ModalDialogComponent } from '../../components/modal-dialog.component';
import {
  formatLongTrDate,
  formatShortTrDate,
  formatTrNumber,
  formatTrPercent
} from '../../utils/format';

@Component({
  selector: 'app-genel-bakis',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ModalDialogComponent],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1 class="page-title">Genel bakış</h1>
        <div class="date-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
          </svg>
          <span>{{ todayLabel }}</span>
        </div>
      </div>

      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      }

      @if (data(); as d) {
        <!-- 4 KPI Cards -->
        <section class="kpi-grid" aria-label="Özet istatistikler">
          <a class="kpi-card card" routerLink="/hayvanlar">
            <div class="kpi-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="7.5" cy="9" r="1.9"/><circle cx="12" cy="6.8" r="2"/><circle cx="16.5" cy="9" r="1.9"/>
                <path d="M12 11.2c-2.6 0-4.9 2.1-4.9 4.5 0 1.6 1.2 2.8 2.8 2.8.9 0 1.5-.3 2.1-.3s1.2.3 2.1.3c1.6 0 2.8-1.2 2.8-2.8 0-2.4-2.3-4.5-4.9-4.5Z"/>
              </svg>
            </div>
            <div>
              <div class="kpi-label">Kayıtlı hayvan</div>
              <div class="kpi-value">{{ formatNum(d.kpi.kayitliHayvan) }}</div>
            </div>
          </a>

          <a class="kpi-card card" routerLink="/muayeneler">
            <div class="kpi-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
            </div>
            <div>
              <div class="kpi-label">Bu ayki muayene</div>
              <div class="kpi-value">{{ formatNum(d.kpi.buAykiMuayene) }}</div>
            </div>
          </a>

          <a class="kpi-card card" routerLink="/asi-uygulamalari">
            <div class="kpi-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5"/>
              </svg>
            </div>
            <div>
              <div class="kpi-label">Bu ayki aşı uygulaması</div>
              <div class="kpi-value">{{ formatNum(d.kpi.buAykiAsi) }}</div>
            </div>
          </a>

          <a class="kpi-card card" routerLink="/receteler">
            <div class="kpi-icon">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
              </svg>
            </div>
            <div>
              <div class="kpi-label">Bu ayki reçete</div>
              <div class="kpi-value">{{ formatNum(d.kpi.buAykiRecete) }}</div>
            </div>
          </a>
        </section>

        <!-- Main 2-column grid -->
        <section class="dashboard-main">
          <!-- Son muayeneler -->
          <div class="card panel-card">
            <div class="panel-header">
              <h2 class="panel-title">Son muayeneler</h2>
              <a routerLink="/muayeneler" class="panel-meta">Son 5 kayıt</a>
            </div>
            <div class="table-wrapper" tabindex="0" role="region" aria-label="Son muayeneler tablosu">
              <table class="vet-table dashboard-table">
                <thead>
                  <tr>
                    <th>Hayvan</th>
                    <th>Tanı</th>
                    <th>Tarih</th>
                    <th>Uzmanlık</th>
                  </tr>
                </thead>
                <tbody>
                  @for (m of d.sonMuayeneler; track m.hayvan_ID + '-' + m.vet_ID + '-' + m.muayene_tarihi) {
                    <tr>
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
                      <td>{{ m.tani }}</td>
                      <td class="text-muted nowrap">{{ formatDate(m.muayene_tarihi) }}</td>
                      <td><span class="badge badge-brand">{{ m.uzmanlik_alani }}</span></td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="empty-state">Henüz muayene kaydı bulunmuyor.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Tür dağılımı -->
          <div class="card panel-card species-card">
            <div class="panel-header">
              <h2 class="panel-title">Tür dağılımı</h2>
            </div>
            <div class="species-body">
              <div class="species-total">
                <span class="species-total-num">{{ formatNum(d.kpi.kayitliHayvan) }}</span>
                <span class="species-total-text">kayıtlı hayvan</span>
              </div>

              <div class="species-bar" role="img" aria-label="Hayvan türü dağılım çubuğu">
                @for (item of d.turDagilimi; track item.tur) {
                  @if (item.sayi > 0) {
                    <div
                      class="bar-seg"
                      [style.width.%]="item.yuzde"
                      [style.background]="getBarColor(item.tur)"
                      [title]="item.tur + ': ' + item.sayi"
                    ></div>
                  }
                }
              </div>

              <ul class="species-legend">
                @for (item of d.turDagilimi; track item.tur) {
                  <li>
                    <div class="legend-left">
                      <span class="legend-dot" [style.background]="getBarColor(item.tur)"></span>
                      <span>{{ item.tur }}</span>
                    </div>
                    <div class="legend-right">
                      <span class="legend-count">{{ formatNum(item.sayi) }}</span>
                      <span class="legend-pct">{{ formatPct(item.yuzde) }}</span>
                    </div>
                  </li>
                }
              </ul>
            </div>
          </div>
        </section>

        <!-- Bottom bar: Klinik kadrosu ve sahip kayıtları -->
        <section class="card bottom-strip" aria-label="Klinik kadrosu ve sahip kayıtları">
          <div class="bottom-title">Klinik kadrosu ve sahip kayıtları</div>
          <div class="bottom-links">
            <button type="button" class="strip-link-btn" (click)="openHekimModal()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
              <span>{{ formatNum(d.kpi.veterinerHekim) }} veteriner hekim</span>
            </button>

            <a routerLink="/sahipler" class="strip-link-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <span>{{ formatNum(d.kpi.hayvanSahibi) }} hayvan sahibi</span>
            </a>
          </div>
        </section>
      }
    </div>

    <!-- Veteriner Hekim Yönetimi Modalı -->
    <app-modal-dialog
      [open]="hekimModalOpen()"
      title="Veteriner Hekim Kadrosu"
      [wide]="true"
      (closed)="hekimModalOpen.set(false)"
    >
      @if (hekimError()) {
        <div class="form-error">{{ hekimError() }}</div>
      }

      <div class="vet-list-section">
        <div class="table-wrapper" tabindex="0" role="region" aria-label="Veteriner hekimler listesi">
          <table class="vet-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Hekim</th>
                <th>Uzmanlık</th>
                <th>Telefon</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              @for (h of hekimler(); track h.vet_ID) {
                <tr>
                  <td class="id-cell">#{{ h.vet_ID }}</td>
                  <td><span class="entity-name">{{ h.ad }} {{ h.soyad }}</span></td>
                  <td><span class="badge badge-brand">{{ h.uzmanlik_alani }}</span></td>
                  <td class="text-muted">{{ h.tel_no || '—' }}</td>
                  <td>
                    <div class="inline-actions">
                      <button type="button" class="mini-btn" (click)="editHekim(h)">Düzenle</button>
                      <button type="button" class="mini-btn danger" (click)="deleteHekim(h)">Sil</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <form class="hekim-form" (ngSubmit)="saveHekim()">
        <h3 class="sub-heading">{{ editingHekimId() ? 'Hekim Bilgilerini Güncelle' : 'Yeni Veteriner Hekim Ekle' }}</h3>
        <div class="form-grid">
          <div class="form-field">
            <label for="vetAd">Ad *</label>
            <input id="vetAd" name="ad" [(ngModel)]="hekimForm.ad" required placeholder="Örn: Selin" />
          </div>
          <div class="form-field">
            <label for="vetSoyad">Soyad *</label>
            <input id="vetSoyad" name="soyad" [(ngModel)]="hekimForm.soyad" required placeholder="Örn: Arslan" />
          </div>
          <div class="form-field">
            <label for="vetUzm">Uzmanlık Alanı</label>
            <input id="vetUzm" name="uzmanlik_alani" [(ngModel)]="hekimForm.uzmanlik_alani" placeholder="Örn: Dahiliye, Cerrahi" />
          </div>
          <div class="form-field">
            <label for="vetTel">Telefon</label>
            <input id="vetTel" name="tel_no" [(ngModel)]="hekimForm.tel_no" placeholder="05XX XXX XX XX" />
          </div>
        </div>
        <div class="hekim-form-actions">
          @if (editingHekimId()) {
            <button type="button" class="btn-outline" (click)="resetHekimForm()">Vazgeç</button>
          }
          <button type="submit" class="btn-primary">
            {{ editingHekimId() ? 'Güncelle' : '+ Hekim Ekle' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
  styles: [`
    .date-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 36px;
      padding: 0 14px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-color);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 22px;
    }

    .kpi-card {
      padding: 20px 22px;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: border-color 0.15s, transform 0.12s;
    }

    .kpi-card:hover {
      border-color: var(--brand-soft-border);
      transform: translateY(-1px);
    }

    .kpi-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--brand-soft);
      color: var(--brand);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .kpi-label {
      font-size: 12.5px;
      color: var(--text-muted);
      margin-bottom: 3px;
    }

    .kpi-value {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--text-primary);
      line-height: 1.15;
    }

    .dashboard-main {
      display: grid;
      grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
      gap: 20px;
      margin-bottom: 20px;
    }

    .panel-card {
      overflow: hidden;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 22px 14px;
    }

    .panel-title {
      margin: 0;
      font-size: 15.5px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .panel-meta {
      font-size: 12.5px;
      color: var(--text-muted);
    }

    .panel-meta:hover {
      color: var(--brand);
    }

    .dashboard-table thead th {
      background: var(--bg-surface);
      text-transform: none;
      letter-spacing: 0;
      font-size: 12px;
      font-weight: 500;
      border-top: 1px solid #f2edef;
    }

    .nowrap {
      white-space: nowrap;
    }

    .species-body {
      padding: 4px 22px 22px;
    }

    .species-total {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 14px;
    }

    .species-total-num {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .species-total-text {
      font-size: 13px;
      color: var(--text-muted);
    }

    .species-bar {
      height: 9px;
      border-radius: var(--radius-pill);
      background: #f1ecee;
      overflow: hidden;
      display: flex;
      margin-bottom: 20px;
    }

    .bar-seg {
      height: 100%;
      transition: width 0.3s ease;
    }

    .species-legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .species-legend li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13.5px;
    }

    .legend-left {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      color: var(--text-primary);
    }

    .legend-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .legend-right {
      display: inline-flex;
      align-items: center;
      gap: 14px;
    }

    .legend-count {
      font-weight: 700;
      color: var(--text-primary);
    }

    .legend-pct {
      min-width: 44px;
      text-align: right;
      font-size: 12.5px;
      color: var(--text-muted);
    }

    .bottom-strip {
      padding: 18px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .bottom-title {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .bottom-links {
      display: flex;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }

    .strip-link-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: none;
      background: transparent;
      padding: 6px 10px;
      border-radius: 8px;
      color: var(--text-secondary);
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.15s, color 0.15s;
    }

    .strip-link-btn svg {
      color: var(--brand);
    }

    .strip-link-btn:hover {
      background: var(--brand-soft);
      color: var(--brand);
    }

    .vet-list-section {
      border: 1px solid var(--border-color);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 18px;
    }

    .sub-heading {
      margin: 0 0 12px;
      font-size: 14px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .hekim-form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 14px;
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

    .mini-btn:hover {
      background: var(--bg-subtle);
      color: var(--text-primary);
    }

    .mini-btn.danger {
      color: var(--danger);
      border-color: #fecaca;
    }

    .mini-btn.danger:hover {
      background: var(--danger-soft);
    }

    @media (max-width: 1024px) {
      .kpi-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .dashboard-main {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 560px) {
      .kpi-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class GenelBakisComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly data = signal<DashboardData | null>(null);
  readonly error = signal<string>('');
  readonly todayLabel = formatLongTrDate();

  readonly hekimModalOpen = signal(false);
  readonly hekimler = signal<VeterinerHekimItem[]>([]);
  readonly hekimError = signal('');
  readonly editingHekimId = signal<number | null>(null);

  hekimForm = {
    ad: '',
    soyad: '',
    uzmanlik_alani: '',
    tel_no: ''
  };

  formatDate = formatShortTrDate;
  formatNum = formatTrNumber;
  formatPct = formatTrPercent;

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.api.getDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.error.set('');
      },
      error: () => this.error.set('Backend API sunucusuna bağlanılamadı (http://localhost:3001).')
    });
  }

  getBarColor(tur: string): string {
    switch (tur) {
      case 'Kedi': return 'var(--bar-kedi)';
      case 'Köpek': return 'var(--bar-kopek)';
      case 'Kuş': return 'var(--bar-kus)';
      default: return 'var(--bar-diger)';
    }
  }

  openHekimModal(): void {
    this.hekimError.set('');
    this.resetHekimForm();
    this.hekimModalOpen.set(true);
    this.loadHekimler();
  }

  loadHekimler(): void {
    this.api.getHekimler().subscribe({
      next: (res) => this.hekimler.set(res.items),
      error: () => this.hekimError.set('Hekimler yüklenemedi.')
    });
  }

  editHekim(h: VeterinerHekimItem): void {
    this.editingHekimId.set(h.vet_ID);
    this.hekimForm = {
      ad: h.ad,
      soyad: h.soyad,
      uzmanlik_alani: h.uzmanlik_alani || '',
      tel_no: h.tel_no || ''
    };
  }

  resetHekimForm(): void {
    this.editingHekimId.set(null);
    this.hekimForm = { ad: '', soyad: '', uzmanlik_alani: '', tel_no: '' };
  }

  saveHekim(): void {
    if (!this.hekimForm.ad.trim() || !this.hekimForm.soyad.trim()) {
      this.hekimError.set('Ad ve soyad alanları zorunludur.');
      return;
    }
    this.hekimError.set('');
    const editId = this.editingHekimId();
    const req$ = editId
      ? this.api.updateHekim(editId, this.hekimForm)
      : this.api.createHekim(this.hekimForm);

    req$.subscribe({
      next: () => {
        this.resetHekimForm();
        this.loadHekimler();
        this.loadDashboard();
      },
      error: (err) => this.hekimError.set(err?.error?.error || 'Kayıt işlemi başarısız.')
    });
  }

  deleteHekim(h: VeterinerHekimItem): void {
    if (!confirm(`${h.ad} ${h.soyad} adlı veteriner hekimi silmek istediğinize emin misiniz?`)) return;
    this.api.deleteHekim(h.vet_ID).subscribe({
      next: () => {
        this.loadHekimler();
        this.loadDashboard();
      },
      error: (err) => this.hekimError.set(err?.error?.error || 'Bu hekime ait muayene/reçete kaydı olduğu için silinemedi.')
    });
  }
}
