import mongoose from 'mongoose';
import env from '../config/env.js';
import User from '../models/User.js';

const { name, email, password } = env.admin;

if (!email || !password || password.length < 8 || password === 'change_this_password') {
  console.error('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (8+ characters, not the placeholder) in server/.env first.');
  process.exit(1);
}

await mongoose.connect(env.mongoUri);

const existing = await User.findOne({ email: email.toLowerCase() });
if (existing) {
  if (existing.role === 'admin') {
    console.log(`Admin already exists: ${existing.email}`);
  } else {
    existing.role = 'admin';
    await existing.save();
    console.log(`Existing user promoted to admin: ${existing.email}`);
  }
} else {
  await User.create({ name, email, password, role: 'admin' });
  console.log(`Admin created: ${email}`);
}

await mongoose.disconnect();