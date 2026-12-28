import { ChevronDown } from 'lucide-react';
import useDocumentTitle from '@/hooks/useDocumentTitle';

const FAQS = [
  ['How long does delivery take?', 'Most orders arrive within 5-10 business days. Made-to-order pieces may take longer; the product page shows the estimate.'],
  ['How much does delivery cost?', 'Delivery is a flat rate, and it is free on orders over ৳50,000. The exact charge is shown in your cart before you pay.'],
  ['Which payment methods do you accept?', 'You can pay by Cash on Delivery or securely online through SSLCommerz (cards, mobile banking and net banking).'],
  ['Can I cancel my order?', 'Yes. You can cancel from your account while the order is Pending or Confirmed. After it ships it can no longer be cancelled, but you can use our return policy.'],
  ['Do you assemble the furniture?', 'Products that need assembly say so on the product page. Our delivery team can help with set-up on delivery.'],
  ['What if my item arrives damaged?', 'Contact us within 48 hours with photos and your order number and we will arrange a repair, replacement or refund.'],
  ['How do I track my order?', 'Log in and open Orders in your account to see the live status of every order.'],
  ['Do I need an account to buy?', 'You can browse and fill a cart as a guest. You will need to log in or create an account to check out so we can keep your order history safe.'],
];

export default function FAQ() {
  useDocumentTitle('FAQ');
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">Help</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">Frequently asked questions</h1>
      <div className="mt-10 divide-y divide-beige border-y border-beige">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-sans font-medium">
              {q}
              <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="mt-3 text-stone">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}