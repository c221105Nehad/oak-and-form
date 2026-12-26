import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from './Button';
import { contentService } from '@/services/contentService';
import { isEmail } from '@/utils/format';

export default function NewsletterForm({ onDark = false }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('Enter a valid email address');
    setError('');
    setSubmitting(true);
    try {
      toast.success(await contentService.subscribe(email.trim().toLowerCase()));
      setEmail('');
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mx-auto w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          autoComplete="email"
          aria-invalid={Boolean(error)}
          className="h-12 flex-1 border border-beige bg-white px-4 text-sm text-charcoal focus:border-oak focus:outline-none focus:ring-1 focus:ring-oak"
        />
        <Button type="submit" variant={onDark ? 'light' : 'primary'} size="lg" loading={submitting}>Subscribe</Button>
      </div>
      {error && <p role="alert" className={`mt-2 text-sm ${onDark ? 'text-red-300' : 'text-red-700'}`}>{error}</p>}
    </form>
  );
}