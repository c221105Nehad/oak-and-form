import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { cartService } from '@/services/cartService';
import { storage } from '@/utils/storage';
import { MAX_QTY } from '@/utils/constants';
import { useAuth } from './AuthContext';

const GUEST_KEY = 'of_guest_cart_v1';
const EMPTY = { items: [], issues: [], itemCount: 0, subtotal: 0, discount: 0, shipping: 0, total: 0, coupon: null, couponError: null };

const CartContext = createContext(null);

const readGuest = () => {
  const g = storage.get(GUEST_KEY, null);
  return g && Array.isArray(g.items) ? g : { items: [], couponCode: null };
};
const writeGuest = (g) => storage.set(GUEST_KEY, g);
const sameLine = (a, b) => a.productId === b.productId && (a.variantId || null) === (b.variantId || null);
const toGuestLine = (line) => ({ productId: String(line.product), variantId: line.variantId || null });
const fail = (message) => Object.assign(new Error(message), { userMessage: message });

export const getLineKey = (line) => line.itemId || `${line.product}:${line.variantId || ''}`;

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?._id ?? null;
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const priceGuest = useCallback(
    async (guest) => (guest.items.length ? cartService.price(guest.items, guest.couponCode) : EMPTY),
    []
  );

  const refresh = useCallback(async () => {
    try {
      setCart(userId ? await cartService.get() : await priceGuest(readGuest()));
    } catch {
      /* keep the current state */
    } finally {
      setLoading(false);
    }
  }, [userId, priceGuest]);

  // Load the cart; after login, merge any guest cart into the server cart first.
  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    (async () => {
      const guest = readGuest();
      if (userId && guest.items.length) {
        try {
          const { cart: merged, skipped } = await cartService.merge(guest.items);
          writeGuest({ items: [], couponCode: null });
          if (cancelled) return;
          setCart(merged);
          setLoading(false);
          if (skipped.length) toast(`Some guest cart items could not be added: ${skipped[0].message}`);
          return;
        } catch {
          /* fall through to a normal refresh */
        }
      }
      if (!cancelled) await refresh();
    })();
    return () => { cancelled = true; };
  }, [authLoading, userId, refresh]);

  // Applies a change to the guest cart, prices it on the server, and rolls back if it is invalid.
  const mutateGuest = useCallback(
    async (mutator, productId) => {
      const previous = readGuest();
      const next = mutator({ items: previous.items.map((i) => ({ ...i })), couponCode: previous.couponCode });
      writeGuest(next);
      try {
        const priced = await priceGuest(next);
        const problem = productId && priced.issues.find((i) => i.product === productId);
        if (problem) throw fail(problem.message);
        setCart(priced);
      } catch (err) {
        writeGuest(previous);
        throw err;
      }
    },
    [priceGuest]
  );

  const run = useCallback(async (fn, successMessage) => {
    setBusy(true);
    try {
      await fn();
      if (successMessage) toast.success(successMessage);
      return true;
    } catch (err) {
      toast.error(err.userMessage || 'Something went wrong');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const addItem = useCallback(
    ({ productId, variantId = null, quantity = 1 }) =>
      run(async () => {
        if (userId) {
          setCart(await cartService.add({ productId, variantId, quantity }));
          return;
        }
        await mutateGuest((g) => {
          const existing = g.items.find((i) => sameLine(i, { productId, variantId }));
          const total = (existing?.quantity || 0) + quantity;
          if (total > MAX_QTY) throw fail(`You can order at most ${MAX_QTY} units of an item at a time.`);
          if (existing) existing.quantity = total;
          else g.items.push({ productId, variantId, quantity });
          return g;
        }, productId);
      }, 'Added to cart'),
    [userId, run, mutateGuest]
  );

  const updateQuantity = useCallback(
    (line, quantity) =>
      run(async () => {
        if (userId) {
          setCart(await cartService.update(line.itemId, { quantity }));
          return;
        }
        const target = toGuestLine(line);
        await mutateGuest((g) => {
          const item = g.items.find((i) => sameLine(i, target));
          if (item) item.quantity = quantity;
          return g;
        }, target.productId);
      }),
    [userId, run, mutateGuest]
  );

  const removeItem = useCallback(
    (line) =>
      run(async () => {
        if (userId) {
          setCart(await cartService.remove(line.itemId));
          return;
        }
        const target = toGuestLine(line);
        await mutateGuest((g) => ({ ...g, items: g.items.filter((i) => !sameLine(i, target)) }));
      }, 'Item removed'),
    [userId, run, mutateGuest]
  );

  const changeVariant = useCallback(
    (line, variantId) =>
      run(async () => {
        if (userId) {
          setCart(await cartService.update(line.itemId, { variantId }));
          return;
        }
        const target = toGuestLine(line);
        await mutateGuest((g) => {
          const item = g.items.find((i) => sameLine(i, target));
          if (!item) return g;
          const duplicate = g.items.find((i) => i !== item && sameLine(i, { productId: target.productId, variantId }));
          if (duplicate) {
            duplicate.quantity = Math.min(duplicate.quantity + item.quantity, MAX_QTY);
            g.items = g.items.filter((i) => i !== item);
          } else {
            item.variantId = variantId;
          }
          return g;
        }, target.productId);
      }, 'Options updated'),
    [userId, run, mutateGuest]
  );

  // Removes a product that is no longer available (reported in cart.issues).
  const removeIssueItem = useCallback(
    (issue) =>
      run(async () => {
        if (userId && issue.itemId) {
          setCart(await cartService.remove(issue.itemId));
          return;
        }
        await mutateGuest((g) => ({ ...g, items: g.items.filter((i) => i.productId !== issue.product) }));
      }),
    [userId, run, mutateGuest]
  );

  const applyCoupon = useCallback(
    (code) =>
      run(async () => {
        if (userId) {
          setCart(await cartService.applyCoupon(code));
          return;
        }
        const previous = readGuest();
        if (!previous.items.length) throw fail('Add items to your cart first.');
        writeGuest({ ...previous, couponCode: code.trim().toUpperCase() });
        try {
          const priced = await priceGuest(readGuest());
          if (priced.couponError) throw fail(priced.couponError);
          setCart(priced);
        } catch (err) {
          writeGuest(previous);
          throw err;
        }
      }, 'Coupon applied'),
    [userId, run, priceGuest]
  );

  const removeCoupon = useCallback(
    () =>
      run(async () => {
        if (userId) {
          setCart(await cartService.removeCoupon());
          return;
        }
        const guest = readGuest();
        writeGuest({ ...guest, couponCode: null });
        setCart(await priceGuest(readGuest()));
      }, 'Coupon removed'),
    [userId, run, priceGuest]
  );

  const value = useMemo(
    () => ({
      cart, loading, busy, itemCount: cart.itemCount || 0, refresh, replaceCart: setCart,
      addItem, updateQuantity, removeItem, changeVariant, removeIssueItem, applyCoupon, removeCoupon,
    }),
    [cart, loading, busy, refresh, addItem, updateQuantity, removeItem, changeVariant, removeIssueItem, applyCoupon, removeCoupon]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);