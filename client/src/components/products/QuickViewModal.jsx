import { Link } from 'react-router-dom';
import Modal from '@/components/common/Modal';
import { ErrorState, PageLoader } from '@/components/common/Feedback';
import ProductView from './ProductView';
import useFetch from '@/hooks/useFetch';
import { productService } from '@/services/catalogService';

export default function QuickViewModal({ product, onClose }) {
  const { data, loading, error, reload } = useFetch(
    () => (product ? productService.bySlug(product.slug) : Promise.resolve(null)),
    [product?.slug]
  );

  return (
    <Modal open={Boolean(product)} onClose={onClose} title={product?.name || 'Quick view'} size="xl">
      {loading && <PageLoader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && !loading && (
        <>
          <ProductView product={data} compact />
          <div className="mt-6 border-t border-beige pt-4 text-right">
            <Link to={`/products/${data.slug}`} onClick={onClose} className="text-sm font-medium text-oak-dark hover:text-walnut">
              View full details →
            </Link>
          </div>
        </>
      )}
    </Modal>
  );
}