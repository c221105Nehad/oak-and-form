import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '@/components/common/AuthShell';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/context/AuthContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { isEmail, isPhone, passwordIssue } from '@/utils/format';

export default function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ''}` : '/account';

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 2) v.name = 'Enter your full name';
    if (!isEmail(form.email)) v.email = 'Enter a valid email address';
    if (form.phone && !isPhone(form.phone)) v.phone = 'Enter a valid phone number';
    const pw = passwordIssue(form.password);
    if (pw) v.password = pw;
    if (form.confirm !== form.password) v.confirm = 'Passwords do not match';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim() || undefined, password: form.password });
      toast.success('Your account has been created');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrors({ form: err.userMessage, ...err.fieldErrors });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your details for faster checkout and track every order."
      footer={<>Already have an account? <Link to="/login" state={{ from }} className="font-medium text-oak-dark underline">Log in</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="Full name" autoComplete="name" required value={form.name} error={errors.name} onChange={set('name')} />
        <Input label="Email" type="email" autoComplete="email" required value={form.email} error={errors.email} onChange={set('email')} />
        <Input label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} error={errors.phone} onChange={set('phone')} />
        <Input label="Password" type="password" autoComplete="new-password" required value={form.password} error={errors.password} hint="At least 8 characters with a letter and a number." onChange={set('password')} />
        <Input label="Confirm password" type="password" autoComplete="new-password" required value={form.confirm} error={errors.confirm} onChange={set('confirm')} />
        {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
        <Button type="submit" size="lg" full loading={submitting}>Create account</Button>
      </form>
    </AuthShell>
  );
}