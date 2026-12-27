import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, PackageSearch } from 'lucide-react';
import ProductView from '@/components/products/ProductView';
import ProductGrid, { ProductGridSkeleton } from '@/components/products/ProductGrid';
import ReviewSection from '@/components/products/ReviewSection';
import SectionHeading from '@/components/common/SectionHeading';
import { EmptyState, ErrorState, PageLoader } from '@/components/common/Feedback';
import { buttonClasses } from '@/components/common/Button';
import useFetch from '@/hooks/useFetch';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { getViewedIds, trackViewed } from '@/hooks/useRecentlyViewed';
import { productService } from '@/services/catalogService';
import { titleCase } from '@/utils/format';

function specRows(p) {
  const d = p.dimensions || {};
  const dims = d.length || d.width || d.height ? `${d.length ?? '–'} × ${d.width ?? '–'} × ${d.height ?? '–'} ${d.unit}` : '';
  const a = p.attributes || {};
  return [
    ['SKU', p.sku],
    ['Material', p.materials?.join(', ')],
    ['Colours', p.colors?.map((c) => c.name).join(', ')],
    ['Finishes', p.finishes?.join(', ')],
    ['Dimensions (L × W × H)', dims],
    ['Weight', p.weight?.value ? `${p.weight.value} ${p.weight.unit}` : ''],
    ['Style', p.furnitureStyle ? titleCase(p.furnitureStyle) : ''],
    ['Suitable for', p.roomTypes?.map(titleCase).join(', ')],
    ['Seating capacity', a.seatingCapacity],
    ['Upholstery', a.upholstery],
    ['Tabletop material', a.tabletopMaterial],
    ['Frame material', a.frameMaterial],
    ['Assembly', p.assembly?.isRequired ? p.assembly.details || 'Assembly required' : 'No assembly required'],
    ...(p.specifications || []).map((s) => [s.label, s.value]),
  ].filter(([, v]) => v);
}

function Related({ slug }) {
  const { data, loading } = useFetch(() => productService.related(slug), [slug]);
  if (loading) return <ProductGridSkeleton count={4} />;
  if (!data?.length) return null;
  return (
    <section className="mt-20">
      <SectionHeading title="You may also like" />
      <ProductGrid products={data} columns={4} />
    </section>
  );
}

function RecentlyViewed({ currentId }) {
  const ids = getViewedIds().filter((id) => id !== currentId).slice(0, 4);
  const { data } = useFetch(() => (ids.length ? productService.recentlyViewed(ids) : Promise.resolve([])), [ids.join(',')]);
  if (!data?.length) return null;
  return (
    <section className="mt-20">
      <SectionHeading title="Recently viewed" />
      <ProductGrid products={data} columns={4} />
    </section>
  );
}

export default function ProductDetails() {
  const { slug } = useParams();
  const { data: product, loading, error, status, reload } = useFetch(() => productService.bySlug(slug), [slug]);
  useDocumentTitle(product?.name);

  useEffect(() => {
    if (product?._id) trackViewed(product._id);
  }, [product?._id]);

  if (loading) return <PageLoader />;
  if (status === 404) {
    return (
      <EmptyState icon={PackageSearch} title="Product not found" text="This piece may have been removed or the link is incorrect.">
        <Link to="/shop" className={buttonClasses({})}>Browse all furniture</Link>
      </EmptyState>
    );
  }
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const rows = specRows(product);

  return (
    <div className="container-page py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-stone">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link to="/" className="hover:text-charcoal">Home</Link></li>
          <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
          <li><Link to="/shop" className="hover:text-charcoal">Shop</Link></li>
          {product.category && (
            <>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link to={`/shop?category=${product.category.slug}`} className="hover:text-charcoal">{product.category.name}</Link></li>
            </>
          )}
          <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
          <li aria-current="page" className="text-charcoal">{product.name}</li>
        </ol>
      </nav>

      <ProductView product={product} />

      <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <section aria-labelledby="desc-heading">
          <h2 id="desc-heading" className="text-3xl font-semibold">Description</h2>
          <p className="mt-4 whitespace-pre-line text-stone">{product.description}</p>
        </section>
        <section aria-labelledby="spec-heading">
          <h2 id="spec-heading" className="text-3xl font-semibold">Specifications</h2>
          <dl className="mt-4 divide-y divide-beige border-y border-beige text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[150px_1fr] gap-4 py-3">
                <dt className="text-stone">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="mt-20 border-t border-beige pt-16">
        <ReviewSection product={product} />
      </div>

      <Related slug={product.slug} />
      <RecentlyViewed currentId={product._id} />
    </div>
  );
}