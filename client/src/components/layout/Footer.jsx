import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from '@/components/common/Logo';
import useFetch from '@/hooks/useFetch';
import { categoryService } from '@/services/catalogService';
import { CONTACT } from '@/utils/constants';

const col = 'mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-beige';
const link = 'block py-1 text-sm text-cream/80 hover:text-white';

export default function Footer() {
  const { data: categories } = useFetch(() => categoryService.list(), []);

  return (
    <footer className="bg-charcoal text-cream">
      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-cream/80">
            Modern craftsmanship, natural materials and furniture made to be lived in.
          </p>
          <address className="mt-5 space-y-2 text-sm not-italic text-cream/80">
            <p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{CONTACT.address}</p>
            <p className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{CONTACT.phone}</p>
            <p className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{CONTACT.email}</p>
          </address>
        </div>
        <nav aria-label="Shop">
          <h2 className={col}>Shop</h2>
          {(categories || []).slice(0, 6).map((c) => (
            <Link key={c._id} to={`/shop?category=${c.slug}`} className={link}>{c.name}</Link>
          ))}
          <Link to="/shop" className={link}>All furniture</Link>
        </nav>
        <nav aria-label="Company">
          <h2 className={col}>Company</h2>
          <Link to="/about" className={link}>About us</Link>
          <Link to="/contact" className={link}>Contact</Link>
          <Link to="/faq" className={link}>FAQ</Link>
          <Link to="/account/orders" className={link}>Track your order</Link>
        </nav>
        <nav aria-label="Policies">
          <h2 className={col}>Policies</h2>
          <Link to="/shipping-policy" className={link}>Shipping &amp; delivery</Link>
          <Link to="/return-policy" className={link}>Returns &amp; refunds</Link>
          <Link to="/privacy-policy" className={link}>Privacy policy</Link>
          <Link to="/terms" className={link}>Terms &amp; conditions</Link>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-cream/70 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Oak &amp; Form. All rights reserved.</p>
          <p>Cash on Delivery · Secure online payment via SSLCommerz</p>
        </div>
      </div>
    </footer>
  );
}