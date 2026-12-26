import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Button from '@/components/common/Button';
import { titleCase, formatPrice } from '@/utils/format';

function Section({ title, children, defaultOpen = true }) {
  return (
    <details open={defaultOpen} className="group border-b border-beige/70 py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold uppercase tracking-wider">
        {title}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

function CheckGroup({ options, selected, onChange, format = (x) => x }) {
  const toggle = (v) => onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  return (
    <ul className="space-y-2.5">
      {options.map((o) => (
        <li key={o}>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-oak-dark" checked={selected.includes(o)} onChange={() => toggle(o)} />
            {format(o)}
          </label>
        </li>
      ))}
    </ul>
  );
}

function Radio({ name, checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input type="radio" name={name} className="h-4 w-4 accent-oak-dark" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}

function PriceRange({ values, range, onChange }) {
  const [min, setMin] = useState(values.minPrice);
  const [max, setMax] = useState(values.maxPrice);
  const apply = (e) => {
    e.preventDefault();
    onChange({ minPrice: min, maxPrice: max });
  };
  return (
    <form onSubmit={apply}>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="min-price">Minimum price</label>
        <input id="min-price" type="number" min="0" inputMode="numeric" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} className="h-10 w-full border border-beige bg-white px-2 text-sm" />
        <span aria-hidden="true">–</span>
        <label className="sr-only" htmlFor="max-price">Maximum price</label>
        <input id="max-price" type="number" min="0" inputMode="numeric" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} className="h-10 w-full border border-beige bg-white px-2 text-sm" />
      </div>
      {range?.max > 0 && <p className="mt-2 text-xs text-stone">Range: {formatPrice(range.min)} – {formatPrice(range.max)}</p>}
      <Button type="submit" variant="outline" size="sm" className="mt-3">Apply</Button>
    </form>
  );
}

export default function ProductFilters({ values, options, categories, onChange, onClear, hasFilters }) {
  return (
    <div>
      <div className="flex items-center justify-between pb-2">
        <h2 className="font-sans text-sm font-semibold uppercase tracking-wider">Filters</h2>
        {hasFilters && <button type="button" onClick={onClear} className="text-xs text-oak-dark underline hover:text-walnut">Clear all</button>}
      </div>

      <Section title="Category">
        <div className="space-y-2.5">
          <Radio name="category" checked={!values.category} onChange={() => onChange({ category: '' })}>All furniture</Radio>
          {categories.map((c) => (
            <Radio key={c._id} name="category" checked={values.category === c.slug} onChange={() => onChange({ category: c.slug })}>
              {c.name} <span className="text-xs text-stone">({c.productCount})</span>
            </Radio>
          ))}
        </div>
      </Section>

      <Section title="Price (BDT)">
        <PriceRange key={`${values.minPrice}-${values.maxPrice}`} values={values} range={options?.priceRange} onChange={onChange} />
      </Section>

      {options?.materials?.length > 0 && (
        <Section title="Material"><CheckGroup options={options.materials} selected={values.material} onChange={(v) => onChange({ material: v })} /></Section>
      )}
      {options?.colors?.length > 0 && (
        <Section title="Colour"><CheckGroup options={options.colors} selected={values.color} onChange={(v) => onChange({ color: v })} /></Section>
      )}
      {options?.styles?.length > 0 && (
        <Section title="Style" defaultOpen={false}><CheckGroup options={options.styles} selected={values.style} onChange={(v) => onChange({ style: v })} format={titleCase} /></Section>
      )}
      {options?.rooms?.length > 0 && (
        <Section title="Room" defaultOpen={false}><CheckGroup options={options.rooms} selected={values.room} onChange={(v) => onChange({ room: v })} format={titleCase} /></Section>
      )}

      <Section title="Availability">
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-oak-dark" checked={values.availability === 'in-stock'} onChange={(e) => onChange({ availability: e.target.checked ? 'in-stock' : '' })} />
          In stock only
        </label>
      </Section>

      <Section title="Rating">
        <div className="space-y-2.5">
          <Radio name="rating" checked={!values.rating} onChange={() => onChange({ rating: '' })}>Any rating</Radio>
          <Radio name="rating" checked={values.rating === '4'} onChange={() => onChange({ rating: '4' })}>4 stars &amp; up</Radio>
          <Radio name="rating" checked={values.rating === '3'} onChange={() => onChange({ rating: '3' })}>3 stars &amp; up</Radio>
        </div>
      </Section>
    </div>
  );
}