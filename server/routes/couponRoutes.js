import { Router } from 'express';
import { protect, optionalAuth, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { couponRules, previewCouponRules } from '../validators/couponValidators.js';
import {
  previewCoupon, listCoupons, createCoupon, updateCoupon, deleteCoupon,
} from '../controllers/couponController.js';

const router = Router();

router.post('/validate', optionalAuth, previewCouponRules, validate, previewCoupon);

const admin = [protect, restrictTo('admin')];
router.get('/', admin, listCoupons);
router.post('/', admin, couponRules(false), validate, createCoupon);
router.put('/:id', admin, idParam(), couponRules(true), validate, updateCoupon);
router.delete('/:id', admin, idParam(), validate, deleteCoupon);

export default router;