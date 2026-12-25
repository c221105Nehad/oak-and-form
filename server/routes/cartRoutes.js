import { Router } from 'express';
import { protect, optionalAuth } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import {
  addItemRules, updateItemRules, couponRules, itemsListRules, priceRules,
} from '../validators/cartValidators.js';
import {
  getCart, addToCart, updateCartItem, removeCartItem, emptyCart,
  applyCoupon, removeCoupon, mergeCart, priceGuestCart,
} from '../controllers/cartController.js';

const router = Router();

// Public: server-side pricing for guest carts
router.post('/price', optionalAuth, priceRules, validate, priceGuestCart);

router.use(protect);
router.get('/', getCart);
router.post('/items', addItemRules, validate, addToCart);
router.patch('/items/:itemId', idParam('itemId'), updateItemRules, validate, updateCartItem);
router.delete('/items/:itemId', idParam('itemId'), validate, removeCartItem);
router.delete('/', emptyCart);
router.post('/coupon', couponRules, validate, applyCoupon);
router.delete('/coupon', removeCoupon);
router.post('/merge', itemsListRules, validate, mergeCart);

export default router;