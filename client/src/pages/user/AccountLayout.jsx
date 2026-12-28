import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Heart, Lock, LogOut, MapPin, Package, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';

const LINKS = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/account/orders', label: 'Orders', icon: Package },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/security', label: 'Security', icon: Lock },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
];

export default function AccountLayout() {
  useDocumentTitle('My account');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('You have been logged out');
    navigate('/');
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">My account</h1>
      <p className="mt-2 text-stone">Hello, {user.name}.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[230px_1fr]">
        <nav aria-label="Account" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex shrink-0 items-center gap-3 px-4 py-3 text-sm font-medium ${isActive ? 'bg-charcoal text-cream' : 'hover:bg-sand'}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </NavLink>
          ))}
          <button type="button" onClick={handleLogout} className="flex shrink-0 items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-sand">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
          </button>
        </nav>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </div>
  );
}