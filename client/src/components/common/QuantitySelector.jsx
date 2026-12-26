import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ value, onChange, min = 1, max = 10, disabled = false }) {
  return (
    <div role="group" aria-label="Quantity" className="inline-flex h-11 items-center border border-beige bg-white">
      <button type="button" aria-label="Decrease quantity" disabled={disabled || value <= min} onClick={() => onChange(value - 1)} className="flex h-full w-10 items-center justify-center hover:bg-sand disabled:opacity-40">
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="w-10 text-center text-sm font-medium" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} className="flex h-full w-10 items-center justify-center hover:bg-sand disabled:opacity-40">
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}