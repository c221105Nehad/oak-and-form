import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import AuthShell from '@/components/common/AuthShell';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { authService } from '@/services/authService';
import { isEmail } from '@/utils/format';

export default function ForgotPassword() {
  useDocumentTitle('Forgot password');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('Enter a valid email address');
    setError('');
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we'll send you a reset link." footer={<Link to="/login" className="font-medium text-oak-dark underline">Back to log in</Link>}>
      {sent ? (
        <div role="status" className="border border-beige bg-white p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-oak-dark" aria-hidden="true" />
          <p className="mt-3 font-medium">Check your inbox</p>
          <p className="mt-1 text-sm text-stone">If an account exists for {email}, a reset link is on its way. It expires in 30 minutes.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Input label="Email" type="email" autoComplete="email" required value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" size="lg" full loading={submitting}>Send reset link</Button>
        </form>
      )}
    </AuthShell>
  );
}