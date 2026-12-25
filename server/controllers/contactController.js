import ContactMessage from '../models/ContactMessage.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { pick } from '../utils/helpers.js';
import { sendContactNotification } from '../services/emailService.js';

export const submitContact = async (req, res) => {
  const message = await ContactMessage.create(pick(req.body, ['name', 'email', 'phone', 'subject', 'message']));
  sendContactNotification(message);
  sendSuccess(res, { status: 201, message: 'Thanks for reaching out. We will get back to you soon.' });
};