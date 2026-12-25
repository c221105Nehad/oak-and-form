import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { initPaymentRules } from '../validators/orderValidators.js';
import {
  getPaymentMethods, initSslcommerzPayment, sslcommerzSuccess, sslcommerzFail, sslcommerzCancel, sslcommerzIpn,
} from '../controllers/paymentController.js';

const router = Router();

router.get('/methods', getPaymentMethods);
router.post('/sslcommerz/init', protect, initPaymentRules, validate, initSslcommerzPayment);

// Gateway callbacks (browser redirects and server-to-server IPN). No cookies required;
// every result is verified with the gateway before an order is marked paid.
router.post('/sslcommerz/success', sslcommerzSuccess);
router.post('/sslcommerz/fail', sslcommerzFail);
router.post('/sslcommerz/cancel', sslcommerzCancel);
router.post('/sslcommerz/ipn', sslcommerzIpn);

export default router;