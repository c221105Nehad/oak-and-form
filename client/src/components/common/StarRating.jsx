import { Star } from 'lucide-react';

export function StarRating({ value = 0, count, size = 'sm', showValue = false }) {
  const px = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <div
      className="flex items-center gap-1.5"
      role="img"
      aria-label={`Rated ${Number(value).toFixed(1)} out of 5${count !== undefined ? ` from ${count} reviews` : ''}`}
    >
      <div className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={`${px} ${value >= i - 0.5 ? 'fill-oak text-oak' : 'fill-transparent text-beige'}`} />
        ))}
      </div>
      {showValue && <span className="text-sm font-medium">{Number(value).toFixed(1)}</span>}
      {count !== undefined && <span className="text-xs text-stone">({count})</span>}
    </div>
  );
}

export function StarInput({ value, onChange, error }) {
  return (
    <div>
      <div role="radiogroup" aria-label="Your rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
            onClick={() => onChange(i)}
            className="p-0.5"
          >
            <Star className={`h-7 w-7 ${value >= i ? 'fill-oak text-oak' : 'fill-transparent text-beige'}`} />
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}