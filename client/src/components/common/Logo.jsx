import { Link } from 'react-router-dom';

export default function Logo({ light = false, className = '' }) {
  return (
    <Link to="/" aria-label="Oak & Form home" className={`font-display text-2xl font-semibold tracking-tight ${light ? 'text-cream' : 'text-charcoal'} ${className}`}>
      Oak <span className={light ? 'text-beige' : 'text-oak-dark'}>&amp;</span> Form
    </Link>
  );
}