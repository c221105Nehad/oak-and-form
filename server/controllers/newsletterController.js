import Subscriber from '../models/Subscriber.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const subscribe = async (req, res) => {
  const { email } = req.body;
  const existing = await Subscriber.findOne({ email });

  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
      return sendSuccess(res, { message: 'Welcome back! You are subscribed again.' });
    }
    return sendSuccess(res, { message: 'You are already subscribed.', data: { alreadySubscribed: true } });
  }

  await Subscriber.create({ email });
  sendSuccess(res, { status: 201, message: 'Thanks for subscribing!' });
};