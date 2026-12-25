import { Router } from 'express';
import validate from '../middleware/validate.js';
import { formLimiter } from '../middleware/rateLimiters.js';
import { contactRules } from '../validators/miscValidators.js';
import { submitContact } from '../controllers/contactController.js';

const router = Router();
router.post('/', formLimiter, contactRules, validate, submitContact);
export default router;