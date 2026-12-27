import { Check } from 'lucide-react';
import { ORDER_STEPS } from '@/utils/constants';
import { titleCase } from '@/utils/format';

export default function OrderTracker({ order }) {
  if (order.orderStatus === 'cancelled') {
    return (
      <p className="bg-red-50 p-4 text-sm text-red-900">
        This order was cancelled{order.cancellationReason ? `: ${order.cancellationReason}` : '.'}
      </p>
    );
  }
  const current = ORDER_STEPS.indexOf(order.orderStatus);
  return (
    <ol className="grid grid-cols-3 gap-y-6 sm:grid-cols-6" aria-label="Order progress">
      {ORDER_STEPS.map((step, i) => (
        <li key={step} aria-current={i === current ? 'step' : undefined} className="flex flex-col items-center text-center">
          <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${i <= current ? 'bg-oak-dark text-white' : 'bg-sand text-stone'}`}>
            {i < current ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
          </span>
          <span className={`mt-2 text-xs ${i <= current ? 'font-semibold' : 'text-stone'}`}>{titleCase(step)}</span>
        </li>
      ))}
    </ol>
  );
}