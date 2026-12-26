import { formatPrice } from '@/utils/format';

export default function Price({ current, original, discountPercent = 0, size = 'md' }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-semibold ${size === 'lg' ? 'text-2xl' : 'text-base'}`}>{formatPrice(current)}</span>
      {discountPercent > 0 && (
        <>
          <span className="text-sm text-stone line-through">
            <span className="sr-only">Original price </span>
            {formatPrice(original)}
          </span>
          <span className="text-xs font-semibold text-oak-dark">-{Math.round(discountPercent)}%</span>
        </>
      )}
    </div>
  );
}