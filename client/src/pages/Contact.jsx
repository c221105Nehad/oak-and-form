import { useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';
import { Input, Textarea } from '@/components/common/Input';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { contentService } from '@/services/contentService';
import { CONTACT } from '@/utils/constants';
import { isEmail, isPhone } from '@/utils/format';

const BLANK = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  useDocumentTitle('Contact us');
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 2) v.name = 'Enter your name';
    if (!isEmail(form.email)) v.email = 'Enter a valid email address';
    if (form.phone && !isPhone(form.phone)) v.phone = 'Enter a valid phone number';
    if (form.subject.trim().length < 3) v.subject = 'Enter a subject (at least 3 characters)';
    if (form.message.trim().length < 10) v.message = 'Your message should be at least 10 characters';
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      toast.success(await contentService.contact({ ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), subject: form.subject.trim(), message: form.message.trim() }));
      setForm(BLANK);
      setDone(true);
    } catch (err) {
      setErrors({ ...err.fieldErrors, form: err.userMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-12 sm:py-16">
      <p className="eyebrow">Contact</p>
      <h1 className="mt-2 text-5xl font-semibold tracking-tight">We'd love to hear from you</h1>
      <p className="mt-3 max-w-xl text-stone">Questions about a product, an order or a custom piece? Send us a message and we'll reply within one business day.</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_340px]">
        <form onSubmit={submit} noValidate className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Name" required autoComplete="name" value={form.name} error={errors.name} onChange={set('name')} />
            <Input label="Email" type="email" required autoComplete="email" value={form.email} error={errors.email} onChange={set('email')} />
            <Input label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} error={errors.phone} onChange={set('phone')} />
            <Input label="Subject" required value={form.subject} maxLength={120} error={errors.subject} onChange={set('subject')} />
          </div>
          <Textarea label="Message" required rows={6} maxLength={2000} value={form.message} error={errors.message} onChange={set('message')} />
          {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
          {done && <p role="status" className="text-sm text-green-800">Thanks! Your message has been sent.</p>}
          <Button type="submit" size="lg" loading={submitting}>Send message</Button>
        </form>

        <address className="space-y-5 border border-beige bg-white p-6 text-sm not-italic">
          <p className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-oak-dark" aria-hidden="true" />{CONTACT.address}</p>
          <p className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-oak-dark" aria-hidden="true" /><a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`} className="hover:underline">{CONTACT.phone}</a></p>
          <p className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-oak-dark" aria-hidden="true" /><a href={`mailto:${CONTACT.email}`} className="hover:underline">{CONTACT.email}</a></p>
          <p className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-oak-dark" aria-hidden="true" />{CONTACT.hours}</p>
        </address>
      </div>
    </div>
  );
}