import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Landmark, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { homeFor } from '../utils/routes';

const NAV: Record<string, { to: string; label: string; end?: boolean }[]> = {
  CUSTOMER: [
    { to: '/customer', label: 'Services', end: true },
    { to: '/customer/token', label: 'My token' },
  ],
  STAFF: [{ to: '/staff', label: 'Counter', end: true }],
  ADMIN: [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/admin/users', label: 'Staff & customers' },
    { to: '/admin/counters', label: 'Counters' },
  ],
};

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const portalName = user.role === 'CUSTOMER' ? 'Customer' : user.role === 'STAFF' ? 'Staff' : 'Admin';

  return (
    <div className="min-h-screen">
      <header className="bg-brand text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to={homeFor(user.role)} className="flex items-center gap-2">
            <Landmark className="h-6 w-6" />
            <span className="text-lg font-bold">Smart Queue</span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium">{portalName}</span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden sm:inline">{user.fullName}</span>
            <button
              onClick={() => {
                logout();
                navigate(user.role === 'CUSTOMER' ? '/customer/login' : '/staff/login');
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 font-medium hover:bg-white/25"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {NAV[user.role].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white text-brand-dark' : 'text-white/90 hover:bg-white/15'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
