import { useState } from 'react'
import { ApiError } from '../../lib/api'
import { CARD_COLORS } from '../../data/giftCards'
import { formatCardCode, purchaseGiftCard } from '../../services/giftCardService'
import type { GiftCardProduct, PurchasedGiftCard } from '../../services/giftCardService'
import { CardSVG } from './CardSVG'

const inputCls = 'w-full border border-gray-300 px-3 py-2.5 text-sm outline-none rounded-sm focus:border-gray-500'

// Kart seçildikdən sonra: məbləğ + (istəyə görə) alıcı məlumatı. Alış bitəndə kartın nömrəsi göstərilir.
export function GiftCardPurchaseModal({ product, onClose, onPurchased }: {
  product: GiftCardProduct
  onClose: () => void
  onPurchased: () => void
}) {
  const [amount, setAmount] = useState(String(product.minAmount))
  const [recipientName, setRecipientName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [bought, setBought] = useState<PurchasedGiftCard | null>(null)
  const [copied, setCopied] = useState(false)

  const value = Number(amount.replace(',', '.'))
  const valid = Number.isFinite(value) && value >= product.minAmount && value <= product.maxAmount

  const submit = async () => {
    if (!valid || submitting) {
      setError(`Məbləğ ${product.minAmount} – ${product.maxAmount} AZN arasında olmalıdır`)
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const card = await purchaseGiftCard({
        productId: product.id,
        amount: value,
        ...(recipientName.trim() && { recipientName: recipientName.trim() }),
        ...(recipientEmail.trim() && { recipientEmail: recipientEmail.trim() }),
        ...(message.trim() && { message: message.trim() }),
      })
      setBought(card)
      onPurchased()
    } catch (e) {
      setError(e instanceof ApiError ? (e.fieldErrors().amount ?? e.fieldErrors().recipientEmail ?? e.message) : 'Gözlənilməz xəta baş verdi')
    } finally {
      setSubmitting(false)
    }
  }

  const copy = async () => {
    if (!bought) return
    try { await navigator.clipboard.writeText(bought.code); setCopied(true) } catch { /* icazə yoxdur */ }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl rounded-sm" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{bought ? 'Kartınız hazırdır 🎁' : product.title}</h2>
          <button onClick={onClose} aria-label="Bağla" className="text-gray-400 hover:text-gray-700 text-xl leading-none">✕</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="w-full aspect-[5/3] rounded-md overflow-hidden" style={{ background: CARD_COLORS[product.colorIndex].bg }}>
            <CardSVG colorIndex={product.colorIndex} />
          </div>

          {bought ? (
            <>
              <div className="rounded-sm border border-line bg-surface p-4 text-center">
                <p className="text-xs uppercase tracking-widest text-muted">Kart nömrəsi</p>
                <p className="tabular mt-1 font-mono text-xl font-bold tracking-wider text-ink">{formatCardCode(bought.code)}</p>
                <p className="mt-2 text-sm text-ink">Balans: <b>₼{bought.balance.toFixed(2)}</b></p>
                {bought.expiresAt && <p className="text-xs text-muted">Son istifadə: {new Date(bought.expiresAt).toLocaleDateString('az-AZ')}</p>}
              </div>
              <p className="text-xs text-muted">
                Bu nömrəni hədiyyə etdiyiniz şəxsə göndərin. Kartı sifariş zamanı ödəniş mərhələsində istifadə etmək olar.
                Nömrəni həmişə "Aldığım kartlar" bölməsində də görə bilərsiniz.
              </p>
              <div className="flex gap-3">
                <button onClick={copy} className="flex-1 py-3 text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-sm">
                  {copied ? 'Kopyalandı ✓' : 'Nömrəni kopyala'}
                </button>
                <button onClick={onClose} className="flex-1 py-3 text-sm font-bold tracking-wider text-white rounded-sm bg-primary hover:opacity-90">
                  BAĞLA
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Məbləğ (₼) — {product.minAmount} ilə {product.maxAmount} arası</label>
                <input type="number" inputMode="decimal" min={product.minAmount} max={product.maxAmount} step="0.01"
                  value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Alıcının adı (istəyə görə)</label>
                <input value={recipientName} maxLength={60} onChange={(e) => setRecipientName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Alıcının e-poçtu (istəyə görə)</label>
                <input type="email" value={recipientEmail} maxLength={120} onChange={(e) => setRecipientEmail(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Təbrik mesajı (istəyə görə)</label>
                <textarea value={message} maxLength={300} rows={3} onChange={(e) => setMessage(e.target.value)} className={inputCls} />
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-sm">{error}</p>}

              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-3 text-sm font-medium border border-gray-300 text-gray-600 hover:bg-gray-50 rounded-sm">
                  Ləğv et
                </button>
                <button onClick={submit} disabled={submitting}
                  className="flex-1 py-3 text-sm font-bold tracking-wider text-white rounded-sm bg-primary hover:opacity-90 disabled:opacity-60">
                  {submitting ? 'GÖZLƏYİN...' : valid ? `₼${value.toFixed(2)} AL` : 'AL'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
