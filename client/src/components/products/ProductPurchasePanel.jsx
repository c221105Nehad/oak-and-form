import { useEffect, useMemo, useState } from "react";
import { Heart, Truck, Wrench } from "lucide-react";
import Button from "@/components/common/Button";
import Price from "@/components/common/Price";
import QuantitySelector from "@/components/common/QuantitySelector";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getDisplayPrice } from "@/utils/pricing";
import { MAX_QTY } from "@/utils/constants";

const GROUPS = [
  ["color", "Colour"],
  ["size", "Size"],
  ["material", "Material"],
  ["finish", "Finish"],
];

export default function ProductPurchasePanel({ product, onVariantChange }) {
  const { addItem, busy } = useCart();
  const { has, toggle } = useWishlist();
  const variants = product.variants || [];

  const groups = useMemo(
    () =>
      GROUPS.map(([key, label]) => ({
        key,
        label,
        values: [...new Set(variants.map((v) => v[key]).filter(Boolean))],
      })).filter((g) => g.values.length > 0),
    [variants],
  );

  const [variant, setVariant] = useState(
    () => variants.find((v) => v.stock > 0) || variants[0] || null,
  );
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    onVariantChange?.(variant);
  }, [variant, onVariantChange]);

  const select = (key, value) => {
    const candidates = variants.filter((v) => v[key] === value);
    const best =
      candidates.find((v) =>
        groups.every((g) => g.key === key || v[g.key] === variant?.[g.key]),
      ) ||
      candidates.find((v) => v.stock > 0) ||
      candidates[0];
    if (best) {
      setVariant(best);
      setQuantity(1);
    }
  };

  const available = variants.length
    ? (variant?.stock ?? 0)
    : product.stockQuantity;
  const maxQty = Math.max(Math.min(available, MAX_QTY), 1);
  const price = getDisplayPrice(product, variant);
  const wished = has(product._id);
  const threshold = product.lowStockThreshold ?? 5;

  const stockMessage =
    available <= 0
      ? { text: "Out of stock", cls: "text-red-700" }
      : available <= threshold
        ? { text: `Only ${available} left in stock`, cls: "text-amber-800" }
        : { text: "In stock", cls: "text-green-800" };

  return (
    <div>
      <Price
        current={price.current}
        original={price.original}
        discountPercent={price.discountPercent}
        size="lg"
      />
      <p className={`mt-2 text-sm font-medium ${stockMessage.cls}`}>
        {stockMessage.text}
      </p>

      {groups.map((g) => (
        <fieldset key={g.key} className="mt-6">
          <legend className="mb-2 text-sm font-medium">
            {g.label}:{" "}
            <span className="font-normal text-stone">{variant?.[g.key]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {g.values.map((value) => {
              const selected = variant?.[g.key] === value;
              const inStock = variants.some(
                (v) => v[g.key] === value && v.stock > 0,
              );
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => select(g.key, value)}
                  className={`min-h-10 border px-4 text-sm transition-colors ${
                    selected
                      ? "border-charcoal bg-charcoal text-cream"
                      : "border-beige bg-white hover:border-charcoal"
                  } ${inStock ? "" : "opacity-50 line-through"}`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <QuantitySelector
          value={quantity}
          onChange={setQuantity}
          max={maxQty}
          disabled={available <= 0}
        />
        <Button
          variant="primary"
          size="lg"
          className="min-w-44 flex-1"
          disabled={available <= 0 || busy}
          onClick={() =>
            addItem({
              productId: product._id,
              variantId: variant?._id || null,
              quantity,
            })
          }
        >
          {available <= 0 ? "Out of stock" : "Add to cart"}
        </Button>
        <button
          type="button"
          onClick={() => toggle(product._id)}
          aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="flex h-12 w-12 items-center justify-center border border-beige bg-white hover:border-charcoal"
        >
          <Heart
            className={`h-5 w-5 ${wished ? "fill-oak-dark text-oak-dark" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <ul className="mt-6 space-y-2 border-t border-beige pt-5 text-sm text-stone">
        <li className="flex gap-3">
          <Truck
            className="mt-0.5 h-4 w-4 shrink-0 text-oak-dark"
            aria-hidden="true"
          />
          {product.deliveryInfo}
        </li>
        {product.assembly?.isRequired && (
          <li className="flex gap-3">
            <Wrench
              className="mt-0.5 h-4 w-4 shrink-0 text-oak-dark"
              aria-hidden="true"
            />
            {product.assembly.details || "Assembly required."}
          </li>
        )}
      </ul>
    </div>
  );
}
