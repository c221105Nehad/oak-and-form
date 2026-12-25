import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { getWishlist, addToWishlist, removeFromWishlist, moveToCart } from '../controllers/wishlistController.js';

const router = Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/:productId', idParam('productId'), validate, addToWishlist);
router.delete('/:productId', idParam('productId'), validate, removeFromWishlist);
router.post(
  '/:productId/move-to-cart',
  idParam('productId'),
  body('variantId').optional({ nullable: true }).isMongoId(),
  body('quantity').optional().isInt({ min: 1, max: 10 }).toInt(),
  validate,
  moveToCart
);

export default router;