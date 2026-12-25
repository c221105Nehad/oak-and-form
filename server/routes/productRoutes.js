import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { productRules } from '../validators/productValidators.js';
import {
  listProducts, getFilterOptions, getProductBySlug, getRelatedProducts, getRecentlyViewed,
  createProduct, updateProduct, deleteProduct,
} from '../controllers/productController.js';

const router = Router();

// Public (order matters: fixed paths before :slug)
router.get('/', listProducts);
router.get('/filters', getFilterOptions);
router.get('/recently-viewed', getRecentlyViewed);
router.get('/:slug/related', getRelatedProducts);
router.get('/:slug', getProductBySlug);

// Admin
const admin = [protect, restrictTo('admin')];
router.post('/', admin, productRules(false), validate, createProduct);
router.put('/:id', admin, idParam(), productRules(true), validate, updateProduct);
router.delete('/:id', admin, idParam(), validate, deleteProduct);

export default router;