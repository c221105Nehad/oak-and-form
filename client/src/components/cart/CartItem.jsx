import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';
import QuantitySelector from '@/components/common/QuantitySelector';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import { ErrorState, PageLoader } from '@/components/common/Feedback';
import { useCart } from '@/context/CartContext';
import useFetch from '@/hooks/useFetch';
import { productService } from '@/services/catalogService';
import { formatPrice, variantLabel } from '@/utils/format';
import { MAX_QTY } from '@/utils/constants';

function ChangeOptions({ line, open, onClose }) {
  const { changeVariant, busy } = useCart();
  const [choice, setChoice] = useState(line.variantId || '');
  const { data: product, loading, error, reload } = useFetch(
    () => (open ? productService.bySlug(line.slug) : Promise.resolve(null)),
    [open, line.slug]
  );

  const save = async () => {
    if (choice && choice !== line.variantId && (await changeVariant(line, choice))) onClose();
    else if (choice === line.variantId) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Options for ${line.name}`} size="sm">
      {loading && <PageLoader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {product && (
        <>
          <fieldset className="space-y-2">
            <legend className="sr-only">Choose an option</legend>
            {product.variants.map((v) => (
              <label key={v._id} className={`flex cursor-pointer items-center justify-between gap-3 border p-3 text-sm ${choice === v._id ? 'border-charcoal bg-white' : 'border-beige'} ${v.stock <= 0 ? 'opacity-50' : ''}`}>
                <span className="flex items-center gap-3">
                  <input type="radio" name="variant" className="accent-oak-dark" checked={choice === v._id} disabled={v.stock <= 0} onChange={() => setChoice(v._id)} />
                  {variantLabel(v) || v.sku}
                </span>
                <span className="text-xs text-stone">{v.stock <= 0 ? 'Out of stock' : v.priceAdjustment ? `${v.priceAdjustment > 0 ? '+' : ''}${formatPrice(v.priceAdjustment)}` : ''}</span>
              </label>
            ))}
          </fieldset>
          <Button className="mt-5" full loading={busy} onClick={save}>Update options</Button>
        </>
      )}
    </Modal>
  );
}

export default function CartItem({ line }) {
  const { updateQuantity, removeItem, busy } = useCart();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const max = Math.max(Math.min(line.availableStock, MAX_QTY), 1);
  const href = `/products/${line.slug}`;

  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <Link to={href} className="block h-28 w-24 shrink-0 overflow-hidden bg-sand sm:h-32 sm:w-28" aria-hidden="true" tabIndex={-1}>
        <SafeImage src={line.image} alt="" className="h-full w-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-sans text-base font-medium"><Link to={href} className="hover:text-oak-dark">{line.name}</Link></h3>
            {line.variant && (
              <p className="mt-1 text-sm text-stone">
                {variantLabel(line.variant)}{' '}
                <button type="button" onClick={() => setOptionsOpen(true)} className="ml-1 text-oak-dark underline hover:text-walnut">Change</button>
              </p>
            )}
            <p className="mt-1 text-sm">
              {formatPrice(line.unitPrice)}
              {line.originalUnitPrice > line.unitPrice && <span className="ml-2 text-stone line-through">{formatPrice(line.originalUnitPrice)}</span>}
            </p>
            {line.stockIssue && <p role="alert" className="mt-1 text-sm text-red-700">{line.availableStock > 0 ? `Only ${line.availableStock} available. Please reduce the quantity.` : 'This item is out of stock.'}</p>}
          </div>
          <p className="font-semibold">{formatPrice(line.lineTotal)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-4">
          <QuantitySelector value={line.quantity} max={max} disabled={busy} onChange={(q) => updateQuantity(line, q)} />
          <button type="button" onClick={() => removeItem(line)} disabled={busy} className="flex items-center gap-1.5 text-sm text-stone hover:text-red-700">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove<span className="sr-only"> {line.name}</span>
          </button>
        </div>
      </div>
      {line.variant && <ChangeOptions key={line.variantId} line={line} open={optionsOpen} onClose={() => setOptionsOpen(false)} />}
    </li>
  );
}