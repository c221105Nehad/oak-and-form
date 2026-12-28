import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { authService } from '@/services/authService';
import { passwordIssue } from '@/utils/format';

export default function Security() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!form.currentPassword) v.currentPassword = 'Enter your current password';
    const pw = passwordIssue(form.newPassword);
    if (pw) v.newPassword = pw;
    if (form.confirm !== form.newPassword) v.confirm = 'Passwords do not match';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setErrors({ form: err.userMessage });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="sec-heading" className="max-w-xl">
      <h2 id="sec-heading" className="text-3xl font-semibold">Change password</h2>
      <form onSubmit={submit} noValidate className="mt-6 space-y-5">
        <Input label="Current password" type="password" autoComplete="current-password" required value={form.currentPassword} error={errors.currentPassword} onChange={set('currentPassword')} />
        <Input label="New password" type="password" autoComplete="new-password" required value={form.newPassword} error={errors.newPassword} hint="At least 8 characters with a letter and a number." onChange={set('newPassword')} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" required value={form.confirm} error={errors.confirm} onChange={set('confirm')} />
        {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
        <Button type="submit" loading={saving}>Update password</Button>
      </form>
    </section>
  );
}