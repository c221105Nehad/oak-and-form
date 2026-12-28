import Spinner from "./Spinner";

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";
const variants = {
  primary: "bg-charcoal text-cream hover:bg-walnut",
  accent: "bg-oak-dark text-white hover:bg-walnut",
  outline:
    "border border-charcoal text-charcoal hover:bg-charcoal hover:text-cream",
  ghost: "text-charcoal hover:bg-sand",
  light: "bg-cream text-charcoal hover:bg-white",
  danger:
    "border border-red-700 text-red-700 hover:bg-red-700 hover:text-white",
};
const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-8 text-base",
};

// Use on <Link> elements to get button styling.
export const buttonClasses = ({
  variant = "primary",
  size = "md",
  full = false,
  className = "",
} = {}) =>
  [base, variants[variant], sizes[size], full ? "w-full" : "", className]
    .filter(Boolean)
    .join(" ");

export default function Button({
  variant,
  size,
  full,
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, full, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
