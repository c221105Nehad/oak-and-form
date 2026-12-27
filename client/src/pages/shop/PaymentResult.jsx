import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { buttonClasses } from "@/components/common/Button";
import { PageLoader } from "@/components/common/Feedback";
import { useCart } from "@/context/CartContext";
import useFetch from "@/hooks/useFetch";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { orderService } from "@/services/orderService";
import PayNowButton from "./PayNowButton";

export default function PaymentResult() {
  useDocumentTitle("Payment status");
  const [params] = useSearchParams();
  const status = params.get("status");
  const orderId = params.get("orderId");
  const { refresh } = useCart();

  useEffect(() => {
    refresh();
  }, [refresh]);
  const { data: order, loading } = useFetch(
    () => (orderId ? orderService.get(orderId) : Promise.resolve(null)),
    [orderId],
  );
  if (loading) return <PageLoader />;

  // The URL alone is never trusted: the real payment status comes from the order record.
  const paid = order?.paymentStatus === "paid";
  const view = paid
    ? {
        icon: CheckCircle2,
        color: "text-green-700",
        title: "Payment received",
        text: "Thank you! Your payment was verified and your order is confirmed.",
      }
    : status === "success"
      ? {
          icon: Clock,
          color: "text-amber-700",
          title: "We are confirming your payment",
          text: "Your payment is still being verified. Check your order page in a few minutes.",
        }
      : status === "cancelled"
        ? {
            icon: XCircle,
            color: "text-amber-700",
            title: "Payment cancelled",
            text: "You cancelled the payment. Your order is saved. You can pay now or cancel it.",
          }
        : {
            icon: XCircle,
            color: "text-red-700",
            title: "Payment failed",
            text: "We could not complete your payment. No money was taken. You can try again.",
          };
  const Icon = view.icon;

  return (
    <div className="container-page max-w-xl py-20 text-center">
      <Icon className={`mx-auto h-14 w-14 ${view.color}`} aria-hidden="true" />
      <h1 className="mt-4 text-4xl font-semibold">{view.title}</h1>
      <p className="mt-3 text-stone">{view.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {order && !paid && order.orderStatus !== "cancelled" && (
          <PayNowButton orderId={order._id} />
        )}
        {order && (
          <Link
            to={
              paid
                ? `/order-confirmation/${order._id}`
                : `/account/orders/${order._id}`
            }
            className={buttonClasses({ variant: "outline", size: "lg" })}
          >
            View order
          </Link>
        )}
        <Link to="/shop" className={buttonClasses({ size: "lg" })}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
