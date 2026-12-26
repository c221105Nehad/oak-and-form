import SectionHeading from '@/components/common/SectionHeading';
import { ErrorState } from '@/components/common/Feedback';
import Reveal from '@/components/common/Reveal';
import ProductGrid, { ProductGridSkeleton } from './ProductGrid';
import useFetch from '@/hooks/useFetch';
import { productService } from '@/services/catalogService';

export default function ProductRail({ eyebrow, title, text, params, to, limit = 4, columns = 4 }) {
  const { data, loading, error, reload } = useFetch(() => productService.list({ ...params, limit }), [JSON.stringify(params), limit]);
  const products = data?.data.products || [];

  if (!loading && !error && products.length === 0) return null;

  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow={eyebrow} title={title} text={text} action={to && { to, label: 'View all' }} />
        {loading ? <ProductGridSkeleton count={limit} columns={columns} /> : error ? <ErrorState message={error} onRetry={reload} /> : (
          <Reveal><ProductGrid products={products} columns={columns} /></Reveal>
        )}
      </div>
    </section>
  );
}