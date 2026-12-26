import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Heart, ShoppingBag, User, ChevronDown, Menu, X, LogOut, Package, UserCog, LayoutDashboard } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '@/components/common/Logo';
import MobileMenu from './MobileMenu';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import useFetch from '@/hooks/useFetch';
import { categoryService } from '@/services/catalogService';
import { FREE_SHIPPING_THRESHOLD } from '@/utils/constants';
import { formatPrice } from '@/utils/format';

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hover:text-oak-dark ${isActive ? 'text-oak-dark' : 'text-charcoal'}`;

function CountBadge({ count }) {
  if (!count) return null;
  return (
    <motion.span
      key={count}
      initial={{ scale: 0.6 }}
      animate={{ scale: 1 }}
      aria-hidden="true"
      className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-oak-dark px-1 text-[11px] font-semibold text-white"
    >
      {count}
    </motion.span>
  );
}

const iconBtn = 'relative flex h-10 w-10 items-center justify-center hover:bg-sand';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { data: categories } = useFetch(() => categoryService.list(), []);
  const location = useLocation();
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const [menu, setMenu] = useState(null); // 'categories' | 'user' | null
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [term, setTerm] = useState('');

  useEffect(() => {
    setMenu(null);
    setSearchOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onClick = (e) => {
      if (!headerRef.current?.contains(e.target)) setMenu(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenu(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = term.trim();
    if (q) navigate(`/shop?search=${encodeURIComponent(q)}`);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('You have been logged out');
    navigate('/');
  };

  return (
    <>
      <div className="bg-charcoal px-4 py-2 text-center text-xs text-cream">
        Free delivery on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)} · Cash on Delivery available
      </div>
      <header ref={headerRef} className={`sticky top-0 z-40 border-b bg-cream/95 backdrop-blur transition-shadow ${scrolled ? 'border-beige shadow-sm' : 'border-transparent'}`}>
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button type="button" className={`${iconBtn} lg:hidden`} aria-label="Open menu" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Logo />
          </div>

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/shop" end className={linkClass}>Shop</NavLink>
            <div className="relative">
              <button
                type="button"
                aria-expanded={menu === 'categories'}
                aria-controls="categories-menu"
                onClick={() => setMenu(menu === 'categories' ? null : 'categories')}
                className="flex items-center gap-1 text-sm font-medium hover:text-oak-dark"
              >
                Furniture <ChevronDown className={`h-4 w-4 transition-transform ${menu === 'categories' ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </div>
            <Link to="/shop?sort=newest" className="text-sm font-medium hover:text-oak-dark">New Arrivals</Link>
            <NavLink to="/about" className={linkClass}>About</NavLink>
            <NavLink to="/contact" className={linkClass}>Contact</NavLink>
          </nav>

          <div className="flex items-center gap-1">
            <button type="button" className={iconBtn} aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((o) => !o)}>
              {searchOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
            </button>
            <Link to="/wishlist" className={`${iconBtn} hidden sm:flex`} aria-label={`Wishlist, ${wishlistCount} items`}>
              <Heart className="h-5 w-5" aria-hidden="true" />
              <CountBadge count={wishlistCount} />
            </Link>
            <Link to="/cart" className={iconBtn} aria-label={`Cart, ${itemCount} items`}>
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <CountBadge count={itemCount} />
            </Link>

            <div className="relative hidden lg:block">
              {user ? (
                <>
                  <button
                    type="button"
                    className="flex h-10 items-center gap-2 pl-2 pr-1 hover:bg-sand"
                    aria-expanded={menu === 'user'}
                    aria-haspopup="menu"
                    onClick={() => setMenu(menu === 'user' ? null : 'user')}
                  >
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-oak-dark text-sm font-semibold text-white">
                      {user.avatar?.url ? <img src={user.avatar.url} alt="" className="h-full w-full object-cover" /> : user.name?.[0]?.toUpperCase()}
                    </span>
                    <span className="sr-only">Account menu for {user.name}</span>
                  </button>
                  <AnimatePresence>
                    {menu === 'user' && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="absolute right-0 top-full mt-2 w-56 border border-beige bg-cream py-2 shadow-lg"
                      >
                        <p className="truncate px-4 pb-2 text-sm font-semibold">{user.name}</p>
                        <MenuLink to="/account" icon={UserCog}>My account</MenuLink>
                        <MenuLink to="/account/orders" icon={Package}>My orders</MenuLink>
                        <MenuLink to="/wishlist" icon={Heart}>Wishlist</MenuLink>
                        {isAdmin && <MenuLink to="/admin" icon={LayoutDashboard}>Admin dashboard</MenuLink>}
                        <button type="button" role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-3 border-t border-beige px-4 py-2.5 text-left text-sm hover:bg-sand">
                          <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Link to="/login" className="flex h-10 items-center gap-2 px-3 text-sm font-medium hover:bg-sand">
                  <User className="h-5 w-5" aria-hidden="true" /> Log in
                </Link>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {menu === 'categories' && (
            <motion.div
              id="categories-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute inset-x-0 top-full hidden border-b border-beige bg-cream shadow-lg lg:block"
            >
              <div className="container-page grid grid-cols-4 gap-x-8 gap-y-2 py-8">
                {(categories || []).map((c) => (
                  <Link key={c._id} to={`/shop?category=${c.slug}`} className="group flex items-baseline justify-between py-1.5 text-sm hover:text-oak-dark">
                    <span>{c.name}</span>
                    <span className="text-xs text-stone">{c.productCount}</span>
                  </Link>
                ))}
                {categories && categories.length === 0 && <p className="col-span-4 text-sm text-stone">No categories yet.</p>}
                <Link to="/shop" className="col-span-4 mt-4 border-t border-beige pt-4 text-sm font-medium text-oak-dark hover:text-walnut">
                  Shop all furniture →
                </Link>
              </div>
            </motion.div>
          )}
          {searchOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-beige">
              <form onSubmit={submitSearch} role="search" className="container-page flex gap-3 py-4">
                <label htmlFor="site-search" className="sr-only">Search furniture</label>
                <input
                  id="site-search"
                  autoFocus
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search sofas, beds, dining tables…"
                  className="h-11 flex-1 border border-beige bg-white px-4 text-sm focus:border-oak focus:outline-none focus:ring-1 focus:ring-oak"
                />
                <button type="submit" className="h-11 bg-charcoal px-6 text-sm font-medium text-cream hover:bg-walnut">Search</button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        categories={categories || []}
        user={user}
        isAdmin={isAdmin}
        wishlistCount={wishlistCount}
        onLogout={handleLogout}
      />
    </>
  );
}

function MenuLink({ to, icon: Icon, children }) {
  return (
    <Link to={to} role="menuitem" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-sand">
      <Icon className="h-4 w-4" aria-hidden="true" /> {children}
    </Link>
  );
}