import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { fetchMyGiftCards, formatCardCode } from '../../services/giftCardService'
import type { PurchasedGiftCard } from '../../services/giftCardService'

// Giriş etmiş istifadəçinin aldığı kartlar: nömrə və qalan balans
export function MyGiftCards({ reloadKey }: { reloadKey: number }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [cards, setCards] = useState<PurchasedGiftCard[]>([])

  useEffect(() => {
    if (userId === null) return
    let cancelled = false
    fetchMyGiftCards()
      .then((items) => { if (!cancelled) setCards(items) })
      .catch(() => { /* siyahı yüklənməsə bölmə boş qalır */ })
    return () => { cancelled = true }
  }, [userId, reloadKey])

  if (userId === null || cards.length === 0) return null

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-line">
        <span className="w-6 h-0.5 bg-[#c9a454] rounded-full flex-shrink-0" />
        <h2 className="font-display text-lg font-bold text-ink">Aldığım kartlar</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.id} className="rounded-md border border-line bg-white p-4">
            <p className="text-xs text-muted">{c.product?.title ?? 'Hədiyyə kartı'}{c.recipientName ? ` · ${c.recipientName} üçün` : ''}</p>
            <p className="tabular mt-1 font-mono text-base font-bold tracking-wider text-ink">{formatCardCode(c.code)}</p>
            <p className="mt-2 text-sm text-ink">
              Qalıq: <b>₼{c.balance.toFixed(2)}</b> <span className="text-muted">/ ₼{c.initial.toFixed(2)}</span>
            </p>
            {c.expiresAt && <p className="text-xs text-muted">Son istifadə: {new Date(c.expiresAt).toLocaleDateString('az-AZ')}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
