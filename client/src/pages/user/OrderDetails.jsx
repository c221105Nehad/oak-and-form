import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import OrderTracker from "@/components/checkout/OrderTracker";
import Button from "@/components/common/Button";
import Modal from "@/components/common/Modal";
import { Textarea } from "@/components/common/Input";
import SafeImage from "@/components/common/SafeImage";
import StatusBadge from "@/components/common/StatusBadge";
import { ErrorState, PageLoader } from "@/components/common/Feedback";
import PayNowButton from "@/pages/shop/PayNowButton";
import useFetch from "@/hooks/useFetch";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { orderService } from "@/services/orderService";
import {
  formatDateTime,
  formatPrice,
  titleCase,
  variantLabel,
} from "@/utils/format";

export default function OrderDetails() {
  const { id } = useParams();
  const {
    data: order,
    loading,
    error,
    reload,
  } = useFetch(() => orderService.get(id), [id]);
  useDocumentTitle(order ? `Order ${order.orderNumber}` : "Order");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const a = order.shippingAddress;
  const canCancel = ["pending", "confirmed"].includes(order.orderStatus);
  const canPay =
    order.paymentMethod === "sslcommerz" &&
    order.paymentStatus !== "paid" &&
    order.orderStatus !== "cancelled";

  const cancel = async () => {
    setCancelling(true);
    try {
      await orderService.cancel(order._id, reason.trim());
      toast.success("Order cancelled");
      setCancelOpen(false);
      reload();
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="order-heading">
      <Link to="/account/orders" className="text-sm text-oak-dark underline">
        ← All orders
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="order-heading" className="text-3xl font-semibold">
            Order {order.orderNumber}
          </h2>
          <p className="text-sm text-stone">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={order.orderStatus} />
          <StatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="mt-8 border border-beige bg-white p-6">
        <OrderTracker order={order} />
      </div>

      {(canPay || canCancel) && (
        <div className="mt-4 flex flex-wrap gap-3">
          {canPay && <PayNowButton orderId={order._id} />}
          {canCancel && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel order
            </Button>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="border border-beige bg-white p-6">
          <h3 className="font-sans text-lg font-semibold">Items</h3>
          <ul className="mt-3 divide-y divide-beige">
            {order.items.map((item) => (
              <li key={item._id} className="flex gap-4 py-4 text-sm">
                <div className="h-20 w-16 shrink-0 bg-sand">
                  <SafeImage
                    src={item.image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <Link
                    to={`/products/${item.slug}`}
                    className="font-medium hover:text-oak-dark"
                  >
                    {item.name}
                  </Link>
                  {item.variant && (
                    <p className="text-xs text-stone">
                      {variantLabel(item.variant)}
                    </p>
                  )}
                  <p className="text-stone">
                    {formatPrice(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <p className="font-medium">{formatPrice(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-2 border-t border-beige pt-4 text-sm">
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
        </div>

        <div className="space-y-6">
          <div className="border border-beige bg-white p-5 text-sm">
            <h3 className="font-sans font-semibold">Delivery address</h3>
            <p className="mt-2 text-stone">
              {a.fullName}
              <br />
              {a.address}
              <br />
              {a.area}, {a.city} {a.postalCode}
              <br />
              {a.phone}
            </p>
            {a.instructions && (
              <p className="mt-2 text-stone">Note: {a.instructions}</p>
            )}
          </div>
          <div className="border border-beige bg-white p-5 text-sm">
            <h3 className="font-sans font-semibold">Payment</h3>
            <p className="mt-2 text-stone">
              {order.paymentMethod === "cod"
                ? "Cash on Delivery"
                : "Online payment (SSLCommerz)"}
            </p>
            {order.paymentStatus === "paid" &&
              order.orderStatus === "cancelled" && (
                <p className="mt-2 text-amber-900">
                  Your refund will be processed by our team.
                </p>
              )}
          </div>
          <div className="border border-beige bg-white p-5 text-sm">
            <h3 className="font-sans font-semibold">History</h3>
            <ol className="mt-3 space-y-3">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={i}>
                  <p className="font-medium">{titleCase(h.status)}</p>
                  {h.note && <p className="text-stone">{h.note}</p>}
                  <p className="text-xs text-stone">{formatDateTime(h.at)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        size="sm"
      >
        <p className="text-sm text-stone">
          Items will be returned to stock. This can't be undone.
        </p>
        <Textarea
          className="mt-4"
          label="Reason (optional)"
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <div className="mt-5 flex gap-3">
          <Button variant="outline" full onClick={() => setCancelOpen(false)}>
            Keep order
          </Button>
          <Button variant="danger" full loading={cancelling} onClick={cancel}>
            Cancel order
          </Button>
        </div>
      </Modal>
    </section>
  );
}
