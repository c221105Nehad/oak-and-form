import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import Logo from '@/components/common/Logo';

export default function MobileMenu({ open, onClose, categories, user, isAdmin, wishlistCount, onLogout }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (term.trim()) navigate(`/shop?search=${encodeURIComponent(term.trim())}`);
  };

  const row = 'block border-b border-beige/60 py-3 text-base font-medium';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div className="absolute inset-0 bg-charcoal/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden="true" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-cream p-5"
          >
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button type="button" onClick={onClose} aria-label="Close menu" className="p-2 hover:bg-sand"><X className="h-5 w-5" aria-hidden="true" /></button>
            </div>

            <form onSubmit={submit} role="search" className="mb-4 flex gap-2">
              <label htmlFor="mobile-search" className="sr-only">Search furniture</label>
              <input id="mobile-search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search furniture" className="h-11 flex-1 border border-beige bg-white px-3 text-sm focus:border-oak focus:outline-none" />
              <button type="submit" className="h-11 bg-charcoal px-4 text-sm text-cream">Go</button>
            </form>

            <nav aria-label="Mobile">
              <Link to="/" className={row}>Home</Link>
              <Link to="/shop" className={row}>Shop all</Link>
              <details className="group border-b border-beige/60">
                <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-base font-medium">
                  Furniture <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="pb-3 pl-3">
                  {categories.map((c) => (
                    <li key={c._id}><Link to={`/shop?category=${c.slug}`} className="block py-2 text-sm text-stone hover:text-charcoal">{c.name}</Link></li>
                  ))}
                </ul>
              </details>
              <Link to="/shop?sort=newest" className={row}>New Arrivals</Link>
              <Link to="/about" className={row}>About</Link>
              <Link to="/contact" className={row}>Contact</Link>
              <Link to="/wishlist" className={row}>Wishlist{wishlistCount ? ` (${wishlistCount})` : ''}</Link>
            </nav>

            <div className="mt-6">
              {user ? (
                <>
                  <p className="mb-2 text-sm text-stone">Signed in as {user.name}</p>
                  <Link to="/account" className={row}>My account</Link>
                  <Link to="/account/orders" className={row}>My orders</Link>
                  {isAdmin && <Link to="/admin" className={row}>Admin dashboard</Link>}
                  <button type="button" onClick={onLogout} className="mt-4 h-11 w-full border border-charcoal text-sm font-medium hover:bg-charcoal hover:text-cream">Log out</button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/login" className="flex h-11 items-center justify-center border border-charcoal text-sm font-medium">Log in</Link>
                  <Link to="/register" className="flex h-11 items-center justify-center bg-charcoal text-sm font-medium text-cream">Sign up</Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}