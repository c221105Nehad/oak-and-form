import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam } from '../validators/commonValidators.js';
import { categoryRules } from '../validators/categoryValidators.js';
import {
  listCategories, getCategory, createCategory, updateCategory, deleteCategory,
} from '../controllers/categoryController.js';

const router = Router();

router.get('/', listCategories);
router.get('/:slug', getCategory);

const admin = [protect, restrictTo('admin')];
router.post('/', admin, categoryRules(false), validate, createCategory);
router.put('/:id', admin, idParam(), categoryRules(true), validate, updateCategory);
router.delete('/:id', admin, idParam(), validate, deleteCategory);

export default router;