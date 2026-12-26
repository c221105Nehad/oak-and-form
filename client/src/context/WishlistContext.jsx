import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { wishlistService } from '@/services/cartService';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { replaceCart } = useCart();
  const userId = user?._id ?? null;
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [ids, setIds] = useState(() => new Set());
  const [loading, setLoading] = useState(false);

  const apply = useCallback((list) => {
    setProducts(list);
    setIds(new Set(list.map((p) => String(p._id))));
  }, []);

  useEffect(() => {
    if (!userId) {
      apply([]);
      return undefined;
    }
    let active = true;
    setLoading(true);
    wishlistService
      .get()
      .then(({ products: list }) => active && apply(list))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [userId, apply]);

  const has = useCallback((id) => ids.has(String(id)), [ids]);

  const toggle = useCallback(
    async (productId) => {
      if (!userId) {
        toast('Log in to save items to your wishlist.');
        navigate('/login', { state: { from: location } });
        return;
      }
      const saved = ids.has(String(productId));
      try {
        const res = saved ? await wishlistService.remove(productId) : await wishlistService.add(productId);
        apply(res.products);
        toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
      } catch (err) {
        toast.error(err.userMessage);
      }
    },
    [userId, ids, apply, navigate, location]
  );

  const moveToCart = useCallback(
    async (productId) => {
      try {
        const res = await wishlistService.moveToCart(productId, { quantity: 1 });
        replaceCart(res.cart);
        apply(res.products);
        toast.success('Moved to cart');
      } catch (err) {
        toast.error(err.userMessage);
      }
    },
    [replaceCart, apply]
  );

  const value = useMemo(
    () => ({ products, count: ids.size, loading, has, toggle, moveToCart }),
    [products, ids, loading, has, toggle, moveToCart]
  );
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);