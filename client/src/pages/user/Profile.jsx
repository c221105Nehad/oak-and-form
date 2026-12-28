import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/context/AuthContext';
import { accountService } from '@/services/accountService';
import { isPhone } from '@/utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: user.name || '', phone: user.phone || '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 2) v.name = 'Enter your full name';
    if (form.phone && !isPhone(form.phone)) v.phone = 'Enter a valid phone number';
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      setUser(await accountService.updateProfile({ name: form.name.trim(), phone: form.phone.trim() }));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast.error('Choose a JPEG, PNG or WebP image');
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5 MB');
    setUploading(true);
    try {
      setUser(await accountService.uploadAvatar(file));
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section aria-labelledby="profile-heading" className="max-w-xl">
      <h2 id="profile-heading" className="text-3xl font-semibold">Profile</h2>

      <div className="mt-6 flex items-center gap-5">
        <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-oak-dark text-3xl font-semibold text-white">
          {user.avatar?.url ? <img src={user.avatar.url} alt="Your profile" className="h-full w-full object-cover" /> : user.name[0].toUpperCase()}
        </span>
        <div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} aria-label="Upload profile photo" />
          <Button variant="outline" size="sm" loading={uploading} onClick={() => fileRef.current?.click()}><Camera className="h-4 w-4" aria-hidden="true" /> Change photo</Button>
          <p className="mt-1 text-xs text-stone">JPEG, PNG or WebP, up to 5 MB.</p>
        </div>
      </div>

      <form onSubmit={save} noValidate className="mt-8 space-y-5">
        <Input label="Full name" required autoComplete="name" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Email" type="email" value={user.email} readOnly hint="Your email address can't be changed here." />
        <Input label="Phone" type="tel" autoComplete="tel" value={form.phone} error={errors.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Button type="submit" loading={saving}>Save changes</Button>
      </form>
    </section>
  );
}