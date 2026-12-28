import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import Pagination from '@/components/common/Pagination';
import StatusBadge from '@/components/common/StatusBadge';
import SafeImage from '@/components/common/SafeImage';
import { buttonClasses } from '@/components/common/Button';
import { EmptyState, ErrorState, PageLoader } from '@/components/common/Feedback';
import useFetch from '@/hooks/useFetch';
import { orderService } from '@/services/orderService';
import { formatDate, formatPrice } from '@/utils/format';

export default function Orders() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(() => orderService.list({ page, limit: 8 }), [page]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const orders = data.data.orders;

  return (
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading" className="text-3xl font-semibold">Order history</h2>
      {orders.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" text="When you place an order it will show up here.">
          <Link to="/shop" className={buttonClasses({})}>Start shopping</Link>
        </EmptyState>
      ) : (
        <>
          <ul className="mt-6 space-y-4">
            {orders.map((o) => (
              <li key={o._id} className="border border-beige bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{o.orderNumber}</p>
                    <p className="text-sm text-stone">Placed {formatDate(o.createdAt)}</p>
                  </div>
                  <div className="flex gap-2"><StatusBadge status={o.orderStatus} /><StatusBadge status={o.paymentStatus} /></div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="flex -space-x-2">
                    {o.items.slice(0, 4).map((item, i) => (
                      <span key={i} className="h-12 w-10 overflow-hidden border-2 border-white bg-sand"><SafeImage src={item.image} alt="" className="h-full w-full object-cover" /></span>
                    ))}
                    {o.items.length > 4 && <span className="flex h-12 w-10 items-center justify-center border-2 border-white bg-sand text-xs">+{o.items.length - 4}</span>}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(o.pricing.total)}</p>
                    <Link to={`/account/orders/${o._id}`} className="text-sm font-medium text-oak-dark underline">View details</Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
        </>
      )}
    </section>
  );
}