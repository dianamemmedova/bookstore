import { formatCardCode } from '../../services/giftCardService'

interface Props {
  value: string
  onChange: (v: string) => void
  applied: { code: string; balance: number } | null
  error: string
  checking: boolean
  onApply: () => void
  onRemove: () => void
}

// Ödəniş mərhələsində hədiyyə kartı nömrəsini daxil etmək üçün
export default function GiftCardInput({ value, onChange, applied, error, checking, onApply, onRemove }: Props) {
  return (
    <section>
      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Hədiyyə Kartı</h3>

      {applied ? (
        <div className="flex items-center justify-between rounded-sm border border-green-200 bg-green-50 px-3 py-2.5 text-sm">
          <span className="text-green-700">
            🎁 <span className="font-mono">{formatCardCode(applied.code)}</span> · balans ₼{applied.balance.toFixed(2)}
          </span>
          <button onClick={onRemove} className="text-xs font-semibold text-gray-500 hover:text-gray-800 underline">Sil</button>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <input
              value={formatCardCode(value.replace(/\D/g, '').slice(0, 16))}
              onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 16))}
              inputMode="numeric"
              placeholder="Kart nömrəsi (16 rəqəm)"
              className={`flex-1 border px-3 py-2.5 text-sm outline-none rounded-sm font-mono ${error ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-gray-500'}`}
            />
            <button
              onClick={onApply}
              disabled={checking}
              className="px-4 py-2.5 text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-sm disabled:opacity-60"
            >
              {checking ? '...' : 'Tətbiq et'}
            </button>
          </div>
          {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
        </>
      )}
    </section>
  )
}
