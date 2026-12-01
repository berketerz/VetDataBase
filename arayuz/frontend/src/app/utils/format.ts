const MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const MONTHS_LONG = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export function formatShortTrDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return iso;
  return `${day} ${MONTHS_SHORT[monthIdx]} ${year}`;
}

export function formatLongTrDate(date: Date = new Date()): string {
  return `${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatTrNumber(val: number): string {
  return new Intl.NumberFormat('tr-TR').format(val);
}

export function formatTrPercent(val: number): string {
  return `%${val.toFixed(1).replace('.', ',')}`;
}

export function formatTrCurrency(val: number): string {
  return `${new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val)} ₺`;
}

export function getTurBadgeClass(tur: string): string {
  switch (tur) {
    case 'Kedi': return 'badge badge-kedi';
    case 'Köpek': return 'badge badge-kopek';
    case 'Kuş': return 'badge badge-kus';
    default: return 'badge badge-diger';
  }
}

export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
