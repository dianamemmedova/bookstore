import { getPayMethodLabel } from '../../utils/orderUtils'
import OrderDetailsRow from './OrderDetailsRow'
import Icon from '../ui/Icon'
import { PAYMENT_MAP } from '../../types/order'
import type { Order } from '../../types/order'

export default function OrderPaymentSummary({ order }: { order: Order }) {
  return (
    <div className="rounded-md border border-line bg-white p-4">
      <h4 className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-muted">
        <Icon name="payments" size={15} className="text-muted-gold-text" /> Ödəniş xülasəsi
      </h4>
      <div className="space-y-1.5">
        <OrderDetailsRow label="Aralıq cəm" value={`₼${order.subtotal.toFixed(2)}`} />
        {order.discountAmount > 0 && (
          <OrderDetailsRow label="Endirim" value={`−₼${order.discountAmount.toFixed(2)}`} valueColor="#15803d" />
        )}
        {order.promoCode && <OrderDetailsRow label="Promo kod" value={order.promoCode} />}
        <OrderDetailsRow label="Çatdırılma" value={order.deliveryFee === 0 ? 'Pulsuz' : `₼${order.deliveryFee.toFixed(2)}`} />
        {order.giftCardAmount > 0 && (
          <OrderDetailsRow label="Hədiyyə kartı" value={`−₼${order.giftCardAmount.toFixed(2)}`} valueColor="#15803d" />
        )}
        <OrderDetailsRow label="Ödəniş üsulu" value={getPayMethodLabel(order.payMethod)} />
        <OrderDetailsRow label="Ödəniş statusu" value={PAYMENT_MAP[order.paymentStatus].label} valueColor={PAYMENT_MAP[order.paymentStatus].color} />
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <span className="text-xs font-bold uppercase tracking-wider text-ink">Cəmi</span>
        <span className="tabular font-display text-lg font-bold text-primary">₼{order.payable.toFixed(2)}</span>
      </div>
    </div>
  )
}