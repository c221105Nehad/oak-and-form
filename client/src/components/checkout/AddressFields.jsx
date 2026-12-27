import { Input } from "@/components/common/Input";

export default function AddressFields({
  values,
  errors = {},
  onChange,
  showEmail = false,
}) {
  const set = (name) => (e) => onChange({ ...values, [name]: e.target.value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        label="Full name"
        required
        autoComplete="name"
        value={values.fullName}
        onChange={set("fullName")}
        error={errors.fullName}
      />
      <Input
        label="Phone"
        required
        type="tel"
        autoComplete="tel"
        value={values.phone}
        onChange={set("phone")}
        error={errors.phone}
      />
      {showEmail && (
        <Input
          className="sm:col-span-2"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set("email")}
          error={errors.email}
        />
      )}
      <Input
        className="sm:col-span-2"
        label="Street address"
        required
        autoComplete="street-address"
        value={values.address}
        onChange={set("address")}
        error={errors.address}
      />
      <Input
        label="City"
        required
        autoComplete="address-level2"
        value={values.city}
        onChange={set("city")}
        error={errors.city}
      />
      <Input
        label="Area"
        required
        value={values.area}
        onChange={set("area")}
        error={errors.area}
      />
      <Input
        label="Postal code"
        required
        autoComplete="postal-code"
        value={values.postalCode}
        onChange={set("postalCode")}
        error={errors.postalCode}
      />
    </div>
  );
}
