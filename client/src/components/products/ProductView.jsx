import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductGallery from './ProductGallery';
import ProductPurchasePanel from './ProductPurchasePanel';
import { StarRating } from '@/components/common/StarRating';

// Gallery + title + purchase panel. Shared by the product page and the quick-view modal.
export default function ProductView({ product, compact = false }) {
  const [variantImage, setVariantImage] = useState('');
  const Heading = compact ? 'h2' : 'h1';

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <ProductGallery images={product.images} name={product.name} extraImage={variantImage} />
      <div>
        {product.category && (
          <Link to={`/shop?category=${product.category.slug}`} className="eyebrow hover:text-walnut">{product.category.name}</Link>
        )}
        <Heading className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{product.name}</Heading>
        {product.reviewCount > 0 && (
          <a href={compact ? undefined : '#reviews'} className="mt-3 inline-block">
            <StarRating value={product.averageRating} count={product.reviewCount} showValue />
          </a>
        )}
        {product.shortDescription && <p className="mt-4 text-stone">{product.shortDescription}</p>}
        <div className="mt-6">
          <ProductPurchasePanel
            key={product._id}
            product={product}
            onVariantChange={(v) => setVariantImage(v?.image || '')}
          />
        </div>
      </div>
    </div>
  );
}