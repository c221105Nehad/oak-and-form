import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { idParam } from '../validators/commonValidators.js';
import { profileRules, addressRules } from '../validators/userValidators.js';
import {
  updateProfile, uploadAvatar, listAddresses, addAddress, updateAddress, deleteAddress,
} from '../controllers/userController.js';

const router = Router();
router.use(protect);

router.put('/me', profileRules, validate, updateProfile);
router.post('/me/avatar', uploadSingleImage, uploadAvatar);
router.get('/me/addresses', listAddresses);
router.post('/me/addresses', addressRules(false), validate, addAddress);
router.put('/me/addresses/:id', idParam(), addressRules(true), validate, updateAddress);
router.delete('/me/addresses/:id', idParam(), validate, deleteAddress);

export default router;