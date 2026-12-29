import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, SearchX } from 'lucide-react';
import ProductFilters from '@/components/products/ProductFilters';
import ProductGrid, { ProductGridSkeleton } from '@/components/products/ProductGrid';
import Pagination from '@/components/common/Pagination';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { Select } from '@/components/common/Input';
import { EmptyState, ErrorState } from '@/components/common/Feedback';
import useFetch from '@/hooks/useFetch';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { productService, categoryService } from '@/services/catalogService';
import { SORT_OPTIONS } from '@/utils/constants';
import { formatPrice, titleCase } from '@/utils/format';

const csv = (v) => (v ? v.split(',').filter(Boolean) : []);

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const page = Math.max(parseInt(params.get('page'), 10) || 1, 1);
  const sort = params.get('sort') || 'featured';

  const values = useMemo(
    () => ({
      search: params.get('search') || '',
      category: params.get('category') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      material: csv(params.get('material')),
      color: csv(params.get('color')),
      style: csv(params.get('style')),
      room: csv(params.get('room')),
      availability: params.get('availability') || '',
      rating: params.get('rating') || '',
      featured: params.get('featured') === 'true',
    }),
    [params]
  );

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '' || value === false || (Array.isArray(value) && value.length === 0)) next.delete(key);
      else next.set(key, Array.isArray(value) ? value.join(',') : String(value));
    });
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const clearAll = () => setParams(new URLSearchParams(sort !== 'featured' ? { sort } : {}));

  const { data, loading, error, reload } = useFetch(
    () => productService.list({ ...Object.fromEntries(params), limit: 12, page }),
    [params.toString()]
  );
  const { data: options } = useFetch(() => productService.filters(), []);
  const { data: categories } = useFetch(() => categoryService.list(), []);

  const products = data?.data.products || [];
  const pagination = data?.pagination;
  const currentCategory = (categories || []).find((c) => c.slug === values.category);
  const title = values.search ? `Results for “${values.search}”` : currentCategory?.name || (values.featured ? 'Featured furniture' : 'All furniture');
  useDocumentTitle(title);

  const chips = [
    values.search && { label: `Search: ${values.search}`, remove: () => update({ search: '' }) },
    currentCategory && { label: currentCategory.name, remove: () => update({ category: '' }) },
    values.featured && { label: 'Featured', remove: () => update({ featured: '' }) },
    (values.minPrice || values.maxPrice) && {
      label: `${values.minPrice ? formatPrice(values.minPrice) : 'Any'} – ${values.maxPrice ? formatPrice(values.maxPrice) : 'Any'}`,
      remove: () => update({ minPrice: '', maxPrice: '' }),
    },
    ...['material', 'color', 'style', 'room'].flatMap((key) =>
      values[key].map((v) => ({ label: titleCase(v), remove: () => update({ [key]: values[key].filter((x) => x !== v) }) }))
    ),
    values.availability && { label: 'In stock', remove: () => update({ availability: '' }) },
    values.rating && { label: `${values.rating}★ & up`, remove: () => update({ rating: '' }) },
  ].filter(Boolean);

  const filtersUi = (
    <ProductFilters values={values} options={options} categories={categories || []} onChange={update} onClear={clearAll} hasFilters={chips.length > 0} />
  );

  return (
    <>
      <div className="bg-sand/60">
        <div className="container-page py-12">
          <p className="eyebrow">Shop</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          {currentCategory?.description && <p className="mt-3 max-w-2xl text-stone">{currentCategory.description}</p>}
        </div>
      </div>

      <div className="container-page py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-stone" aria-live="polite">{loading ? 'Loading…' : `${pagination?.total ?? 0} products`}</p>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters{chips.length ? ` (${chips.length})` : ''}
            </Button>
            <Select aria-label="Sort products" value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })} className="w-52">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Active filters">
            {chips.map((chip) => (
              <li key={chip.label}>
                <button type="button" onClick={chip.remove} className="inline-flex items-center gap-1.5 bg-sand px-3 py-1.5 text-xs font-medium hover:bg-beige">
                  {chip.label} <X className="h-3 w-3" aria-hidden="true" /><span className="sr-only">Remove filter</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 grid gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block" aria-label="Product filters">{filtersUi}</aside>
          <div>
            {loading ? (
              <ProductGridSkeleton count={9} columns={3} />
            ) : error ? (
              <ErrorState message={error} onRetry={reload} />
            ) : products.length === 0 ? (
              <EmptyState icon={SearchX} title="No furniture matches your search" text="Try removing a filter or searching for something else.">
                <Button onClick={clearAll}>Clear all filters</Button>
              </EmptyState>
            ) : (
              <>
                <ProductGrid products={products} columns={3} />
                <Pagination page={pagination.page} pages={pagination.pages} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
              </>
            )}
          </div>
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" placement="left">
        {filtersUi}
        <Button full className="mt-6" onClick={() => setFiltersOpen(false)}>Show {pagination?.total ?? ''} results</Button>
      </Modal>
    </>
  );
}