import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';
import Price from '@/components/common/Price';
import Button, { buttonClasses } from '@/components/common/Button';
import { EmptyState, PageLoader } from '@/components/common/Feedback';
import { useWishlist } from '@/context/WishlistContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';

export default function Wishlist() {
  useDocumentTitle('Wishlist');
  const { products, loading, toggle, moveToCart } = useWishlist();

  if (loading) return <PageLoader />;
  if (!products.length) {
    return (
      <EmptyState icon={Heart} title="Your wishlist is empty" text="Tap the heart on any product to save it for later.">
        <Link to="/shop" className={buttonClasses({})}>Browse furniture</Link>
      </EmptyState>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Wishlist</h1>
      <p className="mt-2 text-stone">{products.length} saved {products.length === 1 ? 'item' : 'items'}</p>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {products.map((p) => {
          const hasOptions = p.variants?.length > 0;
          return (
            <li key={p._id} className="flex flex-col">
              <Link to={`/products/${p.slug}`} className="block aspect-[4/5] overflow-hidden bg-sand">
                <SafeImage src={p.mainImage} alt={p.name} className="h-full w-full object-cover" />
              </Link>
              <h2 className="mt-4 font-sans text-base font-medium"><Link to={`/products/${p.slug}`} className="hover:text-oak-dark">{p.name}</Link></h2>
              <div className="mt-1.5"><Price current={p.finalPrice} original={p.price} discountPercent={p.discountPercent} /></div>
              <div className="mt-4 flex gap-2">
                {p.inStock === false ? (
                  <Button variant="outline" size="sm" className="flex-1" disabled>Out of stock</Button>
                ) : hasOptions ? (
                  <Link to={`/products/${p.slug}`} className={buttonClasses({ variant: 'outline', size: 'sm', className: 'flex-1' })}>Select options</Link>
                ) : (
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => moveToCart(p._id)}>Move to cart</Button>
                )}
                <button type="button" onClick={() => toggle(p._id)} aria-label={`Remove ${p.name} from wishlist`} className="flex h-9 w-9 items-center justify-center border border-beige hover:border-red-700 hover:text-red-700">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}