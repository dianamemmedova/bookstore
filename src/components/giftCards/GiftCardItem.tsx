import { CARD_COLORS } from '../../data/giftCards'
import type { GiftCardProduct } from '../../services/giftCardService'
import { CardSVG } from './CardSVG'

export function GiftCardItem({ card, onSelect }: {
  card: GiftCardProduct
  onSelect: (card: GiftCardProduct) => void
}) {
  const range = `${card.minAmount}₼ – ${card.maxAmount}₼`

  return (
    <button
      onClick={() => onSelect(card)}
      className="w-full flex flex-col text-left rounded-md overflow-hidden ring-1 ring-line transition-transform duration-150 hover:-translate-y-0.5 hover:ring-[#c9a454]"
    >
      <div className="w-full relative aspect-[5/3]" style={{ background: CARD_COLORS[card.colorIndex].bg }}>
        <CardSVG colorIndex={card.colorIndex} />
        <span className="absolute bottom-1.5 right-1.5 bg-black/40 text-[#e8d5a3] text-[9px] font-semibold px-1.5 py-0.5 rounded">
          {range}
        </span>
      </div>
      <div className="bg-white p-2.5 flex-1">
        <p className="text-xs font-semibold text-ink leading-snug line-clamp-2">{card.title}</p>
        <p className="text-xs text-muted mt-0.5">{card.subtitle}</p>
        <p className="tabular text-xs font-semibold text-muted-gold-text mt-1">{range}</p>
      </div>
    </button>
  )
}
