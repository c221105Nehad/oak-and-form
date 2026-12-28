import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '@/components/common/AuthShell';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/context/AuthContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { authService } from '@/services/authService';
import { passwordIssue } from '@/utils/format';

export default function ResetPassword() {
  useDocumentTitle('Choose a new password');
  const { token } = useParams();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    const pw = passwordIssue(form.password);
    if (pw) v.password = pw;
    if (form.confirm !== form.password) v.confirm = 'Passwords do not match';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      setUser(await authService.resetPassword(token, form.password));
      toast.success('Password updated. You are now logged in.');
      navigate('/account', { replace: true });
    } catch (err) {
      setErrors({ form: err.userMessage, ...(err.fieldErrors.password && { password: err.fieldErrors.password }) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" footer={<Link to="/forgot-password" className="font-medium text-oak-dark underline">Request a new link</Link>}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Input label="New password" type="password" autoComplete="new-password" required value={form.password} error={errors.password} hint="At least 8 characters with a letter and a number." onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" required value={form.confirm} error={errors.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
        <Button type="submit" size="lg" full loading={submitting}>Update password</Button>
      </form>
    </AuthShell>
  );
}