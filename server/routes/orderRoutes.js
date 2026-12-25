import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { createOrderRules, cancelOrderRules } from '../validators/orderValidators.js';
import { createOrder, listMyOrders, getMyOrder, cancelMyOrder } from '../controllers/orderController.js';

const router = Router();
router.use(protect);

router.post('/', createOrderRules, validate, createOrder);
router.get('/', listMyOrders);
router.get('/:id', idParam(), validate, getMyOrder);
router.patch('/:id/cancel', idParam(), cancelOrderRules, validate, cancelMyOrder);

export default router;