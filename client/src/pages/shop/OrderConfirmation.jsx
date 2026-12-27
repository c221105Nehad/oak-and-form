import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { buttonClasses } from "@/components/common/Button";
import { ErrorState, PageLoader } from "@/components/common/Feedback";
import SafeImage from "@/components/common/SafeImage";
import StatusBadge from "@/components/common/StatusBadge";
import useFetch from "@/hooks/useFetch";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { orderService } from "@/services/orderService";
import { formatPrice, variantLabel } from "@/utils/format";
import PayNowButton from "./PayNowButton";

export default function OrderConfirmation() {
  useDocumentTitle("Order confirmed");
  const { id } = useParams();
  const {
    data: order,
    loading,
    error,
    reload,
  } = useFetch(() => orderService.get(id), [id]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const a = order.shippingAddress;
  const unpaidOnline =
    order.paymentMethod === "sslcommerz" &&
    order.paymentStatus !== "paid" &&
    order.orderStatus !== "cancelled";

  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <CheckCircle2
          className="mx-auto h-14 w-14 text-green-700"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Thank you for your order
        </h1>
        <p className="mt-3 text-stone">
          Order number{" "}
          <strong className="text-charcoal">{order.orderNumber}</strong>.{" "}
          {order.paymentMethod === "cod"
            ? "Please keep the payment ready for delivery."
            : order.paymentStatus === "paid"
              ? "Your payment was received."
              : "Complete your payment to confirm the order."}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <StatusBadge status={order.orderStatus} />
          <StatusBadge status={order.paymentStatus} />
        </div>
      </div>

      {unpaidOnline && (
        <div className="mt-6 text-center">
          <PayNowButton orderId={order._id} />
        </div>
      )}

      <section
        className="mt-10 border border-beige bg-white p-6"
        aria-labelledby="summary-heading"
      >
        <h2 id="summary-heading" className="font-sans text-lg font-semibold">
          Order summary
        </h2>
        <ul className="mt-4 divide-y divide-beige">
          {order.items.map((item) => (
            <li key={item._id} className="flex gap-4 py-4 text-sm">
              <div className="h-16 w-14 shrink-0 bg-sand">
                <SafeImage
                  src={item.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                {item.variant && (
                  <p className="text-xs text-stone">
                    {variantLabel(item.variant)}
                  </p>
                )}
                <p className="text-stone">Qty {item.quantity}</p>
              </div>
              <p className="font-medium">{formatPrice(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-beige pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.pricing.subtotal)}</dd>
          </div>
          {order.pricing.discount > 0 && (
            <div className="flex justify-between text-green-800">
              <dt>Discount ({order.coupon?.code})</dt>
              <dd>-{formatPrice(order.pricing.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd>
              {order.pricing.shipping === 0
                ? "Free"
                : formatPrice(order.pricing.shipping)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-beige pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(order.pricing.total)}</dd>
          </div>
        </dl>
        <div className="mt-6 border-t border-beige pt-4 text-sm">
          <h3 className="font-sans font-semibold">Delivering to</h3>
          <p className="mt-1 text-stone">
            {a.fullName}
            <br />
            {a.address}, {a.area}, {a.city} {a.postalCode}
            <br />
            {a.phone}
          </p>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to={`/account/orders/${order._id}`}
          className={buttonClasses({ variant: "outline" })}
        >
          Track this order
        </Link>
        <Link to="/shop" className={buttonClasses({})}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
