import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { createReviewRules, updateReviewRules } from '../validators/reviewValidators.js';
import { listProductReviews, createReview, updateReview, deleteReview } from '../controllers/reviewController.js';

const router = Router();

router.get('/product/:productId', idParam('productId'), validate, listProductReviews);
router.post('/', protect, createReviewRules, validate, createReview);
router.put('/:id', protect, idParam(), updateReviewRules, validate, updateReview);
router.delete('/:id', protect, idParam(), validate, deleteReview);

export default router;