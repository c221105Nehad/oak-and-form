import { useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import AddressFields from '@/components/checkout/AddressFields';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { EmptyState } from '@/components/common/Feedback';
import { useAuth } from '@/context/AuthContext';
import { accountService } from '@/services/accountService';
import { isPhone } from '@/utils/format';

const BLANK = { label: 'Home', fullName: '', phone: '', address: '', city: '', area: '', postalCode: '', isDefault: false };

export default function Addresses() {
  const { user, setUser } = useAuth();
  const addresses = user.addresses || [];
  const [editing, setEditing] = useState(null); // null | 'new' | address object
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const open = (address) => {
    setErrors({});
    setForm(address ? { ...BLANK, ...address } : { ...BLANK, fullName: user.name, phone: user.phone || '' });
    setEditing(address || 'new');
  };

  const save = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.fullName.trim().length < 2) v.fullName = 'Enter a name';
    if (!isPhone(form.phone)) v.phone = 'Enter a valid phone number';
    if (form.address.trim().length < 5) v.address = 'Enter the street address';
    if (form.city.trim().length < 2) v.city = 'Enter the city';
    if (form.area.trim().length < 2) v.area = 'Enter the area';
    if (form.postalCode.trim().length < 3) v.postalCode = 'Enter the postal code';
    setErrors(v);
    if (Object.keys(v).length) return;

    const body = { label: form.label.trim() || 'Home', fullName: form.fullName.trim(), phone: form.phone.trim(), address: form.address.trim(), city: form.city.trim(), area: form.area.trim(), postalCode: form.postalCode.trim(), isDefault: form.isDefault };
    setSaving(true);
    try {
      const list = editing === 'new' ? await accountService.addAddress(body) : await accountService.updateAddress(editing._id, body);
      setUser((u) => ({ ...u, addresses: list }));
      toast.success('Address saved');
      setEditing(null);
    } catch (err) {
      setErrors({ ...err.fieldErrors, form: err.userMessage });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (address) => {
    if (!window.confirm(`Delete the address "${address.label}"?`)) return;
    try {
      const list = await accountService.deleteAddress(address._id);
      setUser((u) => ({ ...u, addresses: list }));
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const makeDefault = async (address) => {
    try {
      const list = await accountService.updateAddress(address._id, { isDefault: true });
      setUser((u) => ({ ...u, addresses: list }));
      toast.success('Default address updated');
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  return (
    <section aria-labelledby="addr-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="addr-heading" className="text-3xl font-semibold">Saved addresses</h2>
        <Button size="sm" onClick={() => open(null)}><Plus className="h-4 w-4" aria-hidden="true" /> Add address</Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState icon={MapPin} title="No saved addresses" text="Save an address to check out faster." />
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a._id} className="border border-beige bg-white p-5 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{a.label}</p>
                {a.isDefault && <span className="bg-sand px-2 py-0.5 text-xs font-semibold">Default</span>}
              </div>
              <p className="mt-2 text-stone">{a.fullName}<br />{a.address}<br />{a.area}, {a.city} {a.postalCode}<br />{a.phone}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
                <button type="button" onClick={() => open(a)} className="text-oak-dark underline">Edit</button>
                {!a.isDefault && <button type="button" onClick={() => makeDefault(a)} className="text-oak-dark underline">Make default</button>}
                <button type="button" onClick={() => remove(a)} className="text-red-700 underline">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add address' : 'Edit address'}>
        <form onSubmit={save} noValidate className="space-y-4">
          <Input label="Label" value={form.label} maxLength={30} onChange={(e) => setForm({ ...form, label: e.target.value })} hint="For example: Home, Office" />
          <AddressFields values={form} errors={errors} onChange={(v) => setForm({ ...form, ...v })} />
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-oak-dark" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
            Use as my default address
          </label>
          {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
          <Button type="submit" full loading={saving}>Save address</Button>
        </form>
      </Modal>
    </section>
  );
}