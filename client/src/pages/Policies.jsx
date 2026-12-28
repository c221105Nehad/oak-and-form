import useDocumentTitle from '@/hooks/useDocumentTitle';

function PolicyPage({ title, intro, sections }) {
  useDocumentTitle(title);
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">Policies</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 text-stone">{intro}</p>
      {sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="text-2xl font-semibold">{s.heading}</h2>
          {s.body.map((p) => <p key={p} className="mt-3 text-stone">{p}</p>)}
        </section>
      ))}
    </div>
  );
}

export const ShippingPolicy = () => (
  <PolicyPage
    title="Shipping & Delivery Policy"
    intro="How and when your Oak & Form furniture reaches you."
    sections={[
      { heading: 'Delivery areas and times', body: ['We deliver across Bangladesh. Standard delivery takes 5-10 business days from order confirmation. Remote areas may take longer.'] },
      { heading: 'Delivery charges', body: ['A flat delivery charge applies to each order and is shown in your cart before you pay. Orders over ৳50,000 qualify for free delivery.'] },
      { heading: 'On delivery', body: ['Please inspect your items when they arrive. If anything is damaged, note it with the delivery team and contact us within 48 hours with photos.'] },
      { heading: 'Order tracking', body: ['Log in and open Orders in your account to follow your order from confirmation to delivery.'] },
    ]}
  />
);

export const ReturnPolicy = () => (
  <PolicyPage
    title="Return & Refund Policy"
    intro="If something isn't right, we want to make it right."
    sections={[
      { heading: 'Returns', body: ['You may request a return within 7 days of delivery for items that are unused and in their original condition and packaging. Made-to-order and customised pieces are not returnable unless faulty.'] },
      { heading: 'Damaged or faulty items', body: ['Contact us within 48 hours of delivery with photos and your order number. We will repair, replace or refund the item.'] },
      { heading: 'Refunds', body: ['Approved refunds are issued to the original payment method, or in cash for Cash on Delivery orders, within 7-10 business days of us receiving the returned item.'] },
      { heading: 'Cancellations', body: ['Orders can be cancelled from your account while they are Pending or Confirmed. Paid online orders that are cancelled are refunded by our team.'] },
    ]}
  />
);

export const PrivacyPolicy = () => (
  <PolicyPage
    title="Privacy Policy"
    intro="What we collect, why we collect it and how we protect it."
    sections={[
      { heading: 'Information we collect', body: ['We collect the details you give us: your name, email, phone number, delivery addresses and order history, plus basic technical data needed to run the site.'] },
      { heading: 'How we use it', body: ['We use your information to process orders, arrange delivery, provide support and, if you opt in, send newsletters. We never sell your personal data.'] },
      { heading: 'Payments', body: ['Online payments are handled by SSLCommerz. We never see or store your card details.'] },
      { heading: 'Your choices', body: ['You can update your details in your account at any time, unsubscribe from emails, or contact us to request a copy or deletion of your data.'] },
    ]}
  />
);

export const Terms = () => (
  <PolicyPage
    title="Terms & Conditions"
    intro="Please read these terms before using our website or placing an order."
    sections={[
      { heading: 'Using the site', body: ['By using this site you agree to these terms. You must provide accurate information when creating an account or placing an order.'] },
      { heading: 'Products and pricing', body: ['We make every effort to describe products and prices accurately. Prices and availability are confirmed when your order is placed and may change without notice before that.'] },
      { heading: 'Orders', body: ['An order is accepted once it is confirmed by us. We may cancel an order if an item is unavailable or a payment cannot be verified, in which case you will be refunded in full.'] },
      { heading: 'Liability', body: ['To the extent permitted by law, our liability is limited to the value of the goods ordered. Nothing in these terms affects your statutory rights.'] },
    ]}
  />
);