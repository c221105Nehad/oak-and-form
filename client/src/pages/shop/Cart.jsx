import { Link } from "react-router-dom";
import { ShoppingBag, AlertTriangle } from "lucide-react";
import CartItem from "@/components/cart/CartItem";
import CouponForm from "@/components/cart/CouponForm";
import OrderSummary from "@/components/cart/OrderSummary";
import Button, { buttonClasses } from "@/components/common/Button";
import { EmptyState, PageLoader } from "@/components/common/Feedback";
import { useCart, getLineKey } from "@/context/CartContext";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { FREE_SHIPPING_THRESHOLD } from "@/utils/constants";
import { formatPrice } from "@/utils/format";

export default function Cart() {
  useDocumentTitle("Your cart");
  const { cart, loading, removeIssueItem, busy } = useCart();

  if (loading) return <PageLoader />;
  if (!cart.items.length && !cart.issues.length) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        text="Looks like you haven't added anything yet."
      >
        <Link to="/shop" className={buttonClasses({})}>
          Start shopping
        </Link>
      </EmptyState>
    );
  }

  const threshold = cart.freeShippingThreshold || FREE_SHIPPING_THRESHOLD;
  const afterDiscount = cart.subtotal - cart.discount;
  const remaining = Math.max(threshold - afterDiscount, 0);
  const progress = Math.min((afterDiscount / threshold) * 100, 100);
  const removable = cart.issues.filter((i) =>
    ["unavailable", "variant"].includes(i.type),
  );
  const blocked = cart.issues.length > 0 || cart.items.length === 0;

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Your cart
      </h1>

      {cart.issues.length > 0 && (
        <div
          role="alert"
          className="mt-6 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Please
            review your cart
          </p>
          <ul className="mt-2 space-y-1">
            {cart.issues.map((issue, i) => (
              <li
                key={`${issue.product}-${i}`}
                className="flex flex-wrap items-center gap-3"
              >
                {issue.message}
                {removable.includes(issue) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeIssueItem(issue)}
                    className="font-medium underline"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <ul
            className="divide-y divide-beige border-y border-beige"
            aria-label="Cart items"
          >
            {cart.items.map((line) => (
              <CartItem key={getLineKey(line)} line={line} />
            ))}
          </ul>
          <Link
            to="/shop"
            className="mt-6 inline-block text-sm font-medium text-oak-dark hover:text-walnut"
          >
            ← Continue shopping
          </Link>
        </div>

        <aside
          className="h-fit border border-beige bg-white p-6"
          aria-label="Order summary"
        >
          <h2 className="mb-4 font-sans text-lg font-semibold">
            Order summary
          </h2>
          <div className="mb-5">
            <p className="mb-2 text-sm">
              {remaining > 0 ? (
                <>
                  Add <strong>{formatPrice(remaining)}</strong> more for free
                  delivery
                </>
              ) : (
                <strong className="text-green-800">
                  You qualify for free delivery
                </strong>
              )}
            </p>
            <div
              className="h-1.5 bg-sand"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progress to free delivery"
            >
              <div
                className="h-full bg-oak transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="mb-5">
            <CouponForm />
          </div>
          <OrderSummary cart={cart} />
          {blocked ? (
            <Button full size="lg" className="mt-6" disabled>
              Proceed to checkout
            </Button>
          ) : (
            <Link
              to="/checkout"
              className={buttonClasses({
                full: true,
                size: "lg",
                className: "mt-6",
              })}
            >
              Proceed to checkout
            </Link>
          )}
          <p className="mt-3 text-center text-xs text-stone">
            Taxes included. Delivery calculated on the server at checkout.
          </p>
        </aside>
      </div>
    </div>
  );
}
