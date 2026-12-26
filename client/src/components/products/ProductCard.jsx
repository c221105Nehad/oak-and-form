import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';
import Price from '@/components/common/Price';
import { StarRating } from '@/components/common/StarRating';
import Button, { buttonClasses } from '@/components/common/Button';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

function ProductCard({ product, onQuickView }) {
  const { addItem, busy } = useCart();
  const { has, toggle } = useWishlist();
  const wished = has(product._id);
  const hasOptions = product.variants?.length > 0;
  const soldOut = product.inStock === false;
  const href = `/products/${product.slug}`;
  const hoverImage = product.images?.[1]?.url;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Link to={href} tabIndex={-1} aria-hidden="true" className="block h-full">
          <SafeImage src={product.mainImage} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          {hoverImage && (
            <SafeImage src={hoverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          )}
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.discountPercent > 0 && <span className="bg-oak-dark px-2 py-1 text-xs font-semibold text-white">-{Math.round(product.discountPercent)}%</span>}
          {soldOut && <span className="bg-charcoal px-2 py-1 text-xs font-semibold text-cream">Sold out</span>}
        </div>

        <button
          type="button"
          onClick={() => toggle(product._id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-cream/95 shadow-sm transition-colors hover:bg-white"
        >
          <Heart className={`h-[18px] w-[18px] ${wished ? 'fill-oak-dark text-oak-dark' : ''}`} aria-hidden="true" />
        </button>

        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-2 bg-cream/95 py-2.5 text-sm font-medium opacity-0 transition focus:translate-y-0 focus:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Eye className="h-4 w-4" aria-hidden="true" /> Quick view
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        {product.category?.name && <p className="text-xs uppercase tracking-wider text-stone">{product.category.name}</p>}
        <h3 className="mt-1 font-sans text-base font-medium leading-snug">
          <Link to={href} className="hover:text-oak-dark">{product.name}</Link>
        </h3>
        {product.reviewCount > 0 && <div className="mt-1.5"><StarRating value={product.averageRating} count={product.reviewCount} /></div>}
        <div className="mt-2"><Price current={product.finalPrice} original={product.price} discountPercent={product.discountPercent} /></div>

        {product.colors?.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            <span className="sr-only">Colours: {product.colors.map((c) => c.name).join(', ')}</span>
            {product.colors.slice(0, 4).map((c) => (
              <span key={c.name} title={c.name} aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-beige" style={{ backgroundColor: c.hex || '#d9cdb8' }} />
            ))}
            {product.colors.length > 4 && <span className="text-xs text-stone">+{product.colors.length - 4}</span>}
          </div>
        )}

        <div className="mt-4 pt-1 md:mt-auto">
          {soldOut ? (
            <Button variant="outline" size="sm" full disabled>Out of stock</Button>
          ) : hasOptions ? (
            <Link to={href} className={buttonClasses({ variant: 'outline', size: 'sm', full: true })}>Select options</Link>
          ) : (
            <Button variant="outline" size="sm" full disabled={busy} onClick={() => addItem({ productId: product._id, quantity: 1 })}>
              Add to cart
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);