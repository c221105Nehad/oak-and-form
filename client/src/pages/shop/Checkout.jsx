import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import AddressFields from "@/components/checkout/AddressFields";
import CouponForm from "@/components/cart/CouponForm";
import OrderSummary from "@/components/cart/OrderSummary";
import SafeImage from "@/components/common/SafeImage";
import Button, { buttonClasses } from "@/components/common/Button";
import { Textarea } from "@/components/common/Input";
import { EmptyState, PageLoader } from "@/components/common/Feedback";
import { useAuth } from "@/context/AuthContext";
import { useCart, getLineKey } from "@/context/CartContext";
import useFetch from "@/hooks/useFetch";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { orderService } from "@/services/orderService";
import { accountService } from "@/services/accountService";
import { formatPrice, isEmail, isPhone, variantLabel } from "@/utils/format";

export default function Checkout() {
  useDocumentTitle("Checkout");
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { cart, loading, refresh } = useCart();
  const { data: methodsData } = useFetch(
    () => orderService.paymentMethods(),
    [],
  );
  const methods = methodsData || { cod: true, sslcommerz: false };

  const addresses = user.addresses || [];
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
  const [mode, setMode] = useState(addresses.length ? "saved" : "new");
  const [selectedId, setSelectedId] = useState(defaultAddress?._id || "");
  const [form, setForm] = useState({
    fullName: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    address: "",
    city: "",
    area: "",
    postalCode: "",
  });
  const [instructions, setInstructions] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <PageLoader />;
  if (!cart.items.length) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        text="Add something to your cart before checking out."
      >
        <Link to="/shop" className={buttonClasses({})}>
          Browse furniture
        </Link>
      </EmptyState>
    );
  }

  const validate = () => {
    const e = {};
    if (mode === "saved") {
      if (!selectedId) e.address = "Choose a delivery address";
    } else {
      if (form.fullName.trim().length < 2) e.fullName = "Enter your full name";
      if (!isPhone(form.phone)) e.phone = "Enter a valid phone number";
      if (form.email && !isEmail(form.email))
        e.email = "Enter a valid email address";
      if (form.address.trim().length < 5)
        e.address = "Enter your street address";
      if (form.city.trim().length < 2) e.city = "Enter your city";
      if (form.area.trim().length < 2) e.area = "Enter your area";
      if (form.postalCode.trim().length < 3)
        e.postalCode = "Enter your postal code";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async (ev) => {
    ev.preventDefault();
    if (cart.issues.length)
      return toast.error("Please review the items in your cart first.");
    if (!validate()) return toast.error("Please fix the highlighted fields.");

    setSubmitting(true);
    try {
      const payload = { paymentMethod, instructions: instructions.trim() };
      if (mode === "saved") {
        payload.addressId = selectedId;
      } else {
        payload.shippingAddress = {
          ...form,
          instructions: instructions.trim(),
        };
        if (saveAddress) {
          try {
            const saved = await accountService.addAddress({
              label: "Home",
              fullName: form.fullName,
              phone: form.phone,
              address: form.address,
              city: form.city,
              area: form.area,
              postalCode: form.postalCode,
            });
            setUser((u) => ({ ...u, addresses: saved }));
          } catch {
            /* saving the address is optional; the order can still go ahead */
          }
        }
      }

      const { order } = await orderService.create(payload);

      if (paymentMethod === "sslcommerz") {
        refresh();
        try {
          window.location.assign(await orderService.initPayment(order._id));
          return;
        } catch (err) {
          toast.error(
            `${err.userMessage} You can retry payment from your order page.`,
          );
          navigate(`/account/orders/${order._id}`, { replace: true });
          return;
        }
      }

      navigate(`/order-confirmation/${order._id}`, { replace: true });
      refresh();
    } catch (err) {
      const mapped = Object.fromEntries(
        Object.entries(err.fieldErrors || {}).map(([k, v]) => [
          k.replace("shippingAddress.", ""),
          v,
        ]),
      );
      setErrors(mapped);
      toast.error(err.userMessage);
      if (err.response?.status === 409) refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const radioCard = (active) =>
    `flex cursor-pointer items-start gap-3 border p-4 text-sm ${active ? "border-charcoal bg-white" : "border-beige hover:border-stone"}`;

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Checkout
      </h1>

      <form
        onSubmit={placeOrder}
        noValidate
        className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]"
      >
        <div className="space-y-10">
          <section aria-labelledby="ship-heading">
            <h2
              id="ship-heading"
              className="mb-4 font-sans text-lg font-semibold"
            >
              Delivery address
            </h2>

            {addresses.length > 0 && (
              <div className="mb-5 space-y-3">
                {addresses.map((a) => (
                  <label
                    key={a._id}
                    className={radioCard(
                      mode === "saved" && selectedId === a._id,
                    )}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="mt-1 accent-oak-dark"
                      checked={mode === "saved" && selectedId === a._id}
                      onChange={() => {
                        setMode("saved");
                        setSelectedId(a._id);
                      }}
                    />
                    <span>
                      <span className="font-semibold">
                        {a.label}: {a.fullName}
                      </span>
                      <span className="block text-stone">
                        {a.address}, {a.area}, {a.city} {a.postalCode}
                      </span>
                      <span className="block text-stone">{a.phone}</span>
                    </span>
                  </label>
                ))}
                <label className={radioCard(mode === "new")}>
                  <input
                    type="radio"
                    name="address"
                    className="mt-1 accent-oak-dark"
                    checked={mode === "new"}
                    onChange={() => setMode("new")}
                  />
                  <span className="font-semibold">Use a new address</span>
                </label>
                {mode === "saved" && errors.address && (
                  <p role="alert" className="text-xs text-red-700">
                    {errors.address}
                  </p>
                )}
              </div>
            )}

            {mode === "new" && (
              <>
                <AddressFields
                  values={form}
                  errors={errors}
                  onChange={setForm}
                  showEmail
                />
                <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-oak-dark"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                  />
                  Save this address for next time
                </label>
              </>
            )}

            <Textarea
              className="mt-5"
              label="Delivery instructions (optional)"
              rows={3}
              maxLength={300}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              hint="Landmarks, gate codes or preferred delivery times."
            />
          </section>

          <section aria-labelledby="pay-heading">
            <h2
              id="pay-heading"
              className="mb-4 font-sans text-lg font-semibold"
            >
              Payment method
            </h2>
            <div className="space-y-3">
              <label className={radioCard(paymentMethod === "cod")}>
                <input
                  type="radio"
                  name="payment"
                  className="mt-1 accent-oak-dark"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <span>
                  <span className="font-semibold">Cash on Delivery</span>
                  <span className="block text-stone">
                    Pay in cash when your furniture arrives.
                  </span>
                </span>
              </label>
              <label
                className={`${radioCard(paymentMethod === "sslcommerz")} ${methods.sslcommerz ? "" : "cursor-not-allowed opacity-60"}`}
              >
                <input
                  type="radio"
                  name="payment"
                  className="mt-1 accent-oak-dark"
                  disabled={!methods.sslcommerz}
                  checked={paymentMethod === "sslcommerz"}
                  onChange={() => setPaymentMethod("sslcommerz")}
                />
                <span>
                  <span className="font-semibold">Pay online (SSLCommerz)</span>
                  <span className="block text-stone">
                    {methods.sslcommerz
                      ? `Cards, mobile banking and net banking.${methods.sandbox ? " (Sandbox mode: no real money moves.)" : ""}`
                      : "Currently unavailable."}
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>

        <aside
          className="h-fit border border-beige bg-white p-6"
          aria-label="Order summary"
        >
          <h2 className="mb-4 font-sans text-lg font-semibold">
            Order summary
          </h2>
          <ul className="mb-5 max-h-72 space-y-4 overflow-y-auto pr-1">
            {cart.items.map((line) => (
              <li key={getLineKey(line)} className="flex gap-3 text-sm">
                <div className="relative h-16 w-14 shrink-0 bg-sand">
                  <SafeImage
                    src={line.image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1 text-[11px] text-cream">
                    {line.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{line.name}</p>
                  {line.variant && (
                    <p className="text-xs text-stone">
                      {variantLabel(line.variant)}
                    </p>
                  )}
                </div>
                <p className="font-medium">{formatPrice(line.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <div className="mb-5">
            <CouponForm />
          </div>
          <OrderSummary cart={cart} />
          {cart.issues.length > 0 && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              Some items need attention.{" "}
              <Link to="/cart" className="underline">
                Review your cart
              </Link>
              .
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            full
            className="mt-6"
            loading={submitting}
            disabled={cart.issues.length > 0}
          >
            {paymentMethod === "cod" ? "Place order" : "Continue to payment"} ·{" "}
            {formatPrice(cart.total)}
          </Button>
          <p className="mt-3 text-center text-xs text-stone">
            Final prices and stock are verified by our server when you place the
            order.
          </p>
        </aside>
      </form>
    </div>
  );
}
