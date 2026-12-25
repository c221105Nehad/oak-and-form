import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { uploadImage, removeImage } from '../controllers/uploadController.js';

const router = Router();
router.use(protect, restrictTo('admin'));

router.post('/image', uploadSingleImage, uploadImage); // ?folder=products|categories
router.delete('/image', removeImage); // body: { publicId }

export default router;