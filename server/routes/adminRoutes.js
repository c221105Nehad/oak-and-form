import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { orderStatusRules, paymentStatusRules } from '../validators/orderValidators.js';
import { customerStatusRules, roleRules, stockAdjustRules } from '../validators/miscValidators.js';
import { adminListProducts, adminGetProduct } from '../controllers/productController.js';
import {
  adminListOrders, adminGetOrder, adminUpdateOrderStatus, adminUpdatePaymentStatus,
} from '../controllers/orderController.js';
import {
  getDashboard, adminListCategories, listCustomers, getCustomer, updateCustomerStatus, updateUserRole,
  listInventory, adjustStock, listMessages, markMessageRead, listSubscribers,
} from '../controllers/adminController.js';

const router = Router();

// Every route below requires a valid session AND the admin role, enforced server-side.
router.use(protect, restrictTo('admin'));

router.get('/dashboard', getDashboard);

router.get('/products', adminListProducts);
router.get('/products/:id', idParam(), validate, adminGetProduct);
router.get('/categories', adminListCategories);

router.get('/orders', adminListOrders);
router.get('/orders/:id', idParam(), validate, adminGetOrder);
router.patch('/orders/:id/status', idParam(), orderStatusRules, validate, adminUpdateOrderStatus);
router.patch('/orders/:id/payment-status', idParam(), paymentStatusRules, validate, adminUpdatePaymentStatus);

router.get('/customers', listCustomers);
router.get('/customers/:id', idParam(), validate, getCustomer);
router.patch('/customers/:id/status', idParam(), customerStatusRules, validate, updateCustomerStatus);
router.patch('/customers/:id/role', idParam(), roleRules, validate, updateUserRole);

router.get('/inventory', listInventory);
router.patch('/inventory/:productId', idParam('productId'), stockAdjustRules, validate, adjustStock);

router.get('/messages', listMessages);
router.patch('/messages/:id/read', idParam(), validate, markMessageRead);
router.get('/subscribers', listSubscribers);

export default router;