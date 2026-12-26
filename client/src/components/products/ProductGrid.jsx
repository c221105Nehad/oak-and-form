import { useState } from 'react';
import ProductCard from './ProductCard';
import QuickViewModal from './QuickViewModal';

const COLUMNS = {
  3: 'grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-[4/5]" />
      <div className="skeleton mt-4 h-3 w-1/3" />
      <div className="skeleton mt-3 h-4 w-3/4" />
      <div className="skeleton mt-3 h-4 w-1/3" />
      <div className="skeleton mt-4 h-9 w-full" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, columns = 4 }) {
  return (
    <div className={`grid gap-x-4 gap-y-10 sm:gap-x-6 ${COLUMNS[columns]}`} role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

export default function ProductGrid({ products, columns = 4 }) {
  const [quickView, setQuickView] = useState(null);
  return (
    <>
      <div className={`grid gap-x-4 gap-y-10 sm:gap-x-6 ${COLUMNS[columns]}`}>
        {products.map((p) => <ProductCard key={p._id} product={p} onQuickView={setQuickView} />)}
      </div>
      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </>
  );
}