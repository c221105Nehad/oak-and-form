import { Router } from 'express';
import validate from '../middleware/validate.js';
import { formLimiter } from '../middleware/rateLimiters.js';
import { newsletterRules } from '../validators/miscValidators.js';
import { subscribe } from '../controllers/newsletterController.js';

const router = Router();
router.post('/subscribe', formLimiter, newsletterRules, validate, subscribe);
export default router;