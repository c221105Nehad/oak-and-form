import { formatPrice } from '@/utils/format';

function Row({ label, value, accent }) {
  return (
    <div className={`flex justify-between ${accent ? 'text-green-800' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default function OrderSummary({ cart }) {
  return (
    <div className="space-y-3 text-sm">
      <Row label="Subtotal" value={formatPrice(cart.subtotal)} />
      {cart.discount > 0 && <Row label={`Discount (${cart.coupon?.code})`} value={`-${formatPrice(cart.discount)}`} accent />}
      <Row label="Shipping" value={cart.shipping === 0 ? 'Free' : formatPrice(cart.shipping)} />
      <div className="flex justify-between border-t border-beige pt-3 text-base font-semibold">
        <span>Total</span>
        <span>{formatPrice(cart.total)}</span>
      </div>
    </div>
  );
}