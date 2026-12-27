import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import Button from '@/components/common/Button';
import { useCart } from '@/context/CartContext';

export default function CouponForm() {
  const { cart, applyCoupon, removeCoupon, busy } = useCart();
  const [code, setCode] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (await applyCoupon(code.trim())) setCode('');
  };

  if (cart.coupon) {
    return (
      <div className="flex items-center justify-between bg-sand px-3 py-2.5 text-sm">
        <span className="flex items-center gap-2 font-medium"><Tag className="h-4 w-4 text-oak-dark" aria-hidden="true" />{cart.coupon.code} applied</span>
        <button type="button" onClick={removeCoupon} disabled={busy} aria-label="Remove coupon" className="p-1 hover:text-red-700"><X className="h-4 w-4" aria-hidden="true" /></button>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Coupon code</label>
        <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" autoComplete="off" className="h-11 min-w-0 flex-1 border border-beige bg-white px-3 text-sm uppercase placeholder:normal-case focus:border-oak focus:outline-none" />
        <Button type="submit" variant="outline" disabled={busy || !code.trim()}>Apply</Button>
      </form>
      {cart.couponError && <p role="alert" className="mt-2 text-sm text-red-700">{cart.couponError}</p>}
    </div>
  );
}