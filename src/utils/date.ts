import type { EventWhen } from '../types/store'

const AZ_MONTHS = ['Yanvar','Fevral','Mart','Aprel','May','İyun','İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr']
const AZ_DAYS   = ['Bazar','Bazar ertəsi','Çərşənbə axşamı','Çərşənbə','Cümə axşamı','Cümə','Şənbə']

/** Qısa ay adları (0-11) */
export const MONTHS_SHORT = ['Yan','Fev','Mar','Apr','May','İyn','İyl','Avq','Sen','Okt','Noy','Dek']

/** "Şənbə, 24 May 2026" */
export function formatDate(iso: string): string {
  if (!iso) return ''
  // "2026-11-24" (yalnız tarix) yerli gün kimi oxunsun, UTC sürüşməsi olmasın
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T00:00:00`) : new Date(iso)
  return `${AZ_DAYS[d.getDay()]}, ${d.getDate()} ${AZ_MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "24 May 2026, Şənbə" */
export function formatDateAz(dateStr: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getDate()} ${AZ_MONTHS[d.getMonth()]} ${d.getFullYear()}, ${AZ_DAYS[d.getDay()]}`
}

/** "24.05.2026" */
export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr)
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`
}

/** "14:35" */
export function formatTime(dateStr: string): string {
  const d = new Date(dateStr)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Bu günün tarixi (YYYY-MM-DD), brauzerin yerli vaxtı ilə */
export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const toIso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

/** Tədbir filtrinin tarix aralığı (serverə from/to kimi gedir). Keçmiş günlər həmişə kənarda qalır: from ən azı bu gündür. */
export function dateRange(when: EventWhen): { from: string; to?: string } {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const today = toIso(now)
  switch (when) {
    case 'today': return { from: today, to: today }
    case 'week': return { from: today, to: toIso(new Date(y, m, now.getDate() - ((now.getDay() + 6) % 7) + 6)) } // həftənin sonu: bazar
    case 'month': return { from: today, to: toIso(new Date(y, m + 1, 0)) }
    case 'next': return { from: toIso(new Date(y, m + 1, 1)), to: toIso(new Date(y, m + 2, 0)) }
    case 'later': return { from: toIso(new Date(y, m + 2, 1)) }
    default: return { from: today }
  }
}

/** Bugündən n gün sonrasının tarixini YYYY-MM-DD formatında qaytarır */
export function getMinDate(daysAfter = 5): string {
  const d = new Date()
  d.setDate(d.getDate() + daysAfter)
  return d.toISOString().split('T')[0]
}