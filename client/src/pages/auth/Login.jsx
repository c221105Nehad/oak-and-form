import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '@/components/common/AuthShell';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/context/AuthContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { isEmail } from '@/utils/format';

export default function Login() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ''}` : '/account';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!isEmail(form.email)) v.email = 'Enter a valid email address';
    if (!form.password) v.password = 'Enter your password';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      await login({ email: form.email.trim().toLowerCase(), password: form.password });
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrors({ form: err.userMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to view your orders, wishlist and saved addresses."
      footer={<>New to Oak &amp; Form? <Link to="/register" state={{ from }} className="font-medium text-oak-dark underline">Create an account</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Email" type="email" autoComplete="email" required value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Password" type="password" autoComplete="current-password" required value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <div className="text-right text-sm"><Link to="/forgot-password" className="text-oak-dark underline">Forgot password?</Link></div>
        {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
        <Button type="submit" size="lg" full loading={submitting}>Log in</Button>
      </form>
    </AuthShell>
  );
}