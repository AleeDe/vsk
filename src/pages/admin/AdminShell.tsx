import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Tags, Users, Percent, PackageSearch, ShoppingCart } from 'lucide-react';
import { cn } from '../../lib/utils';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/partners', label: 'Users & Partners', icon: Users },
  { href: '/admin/commissions', label: 'Sales Fees', icon: Percent },
  { href: '/admin/listings', label: 'Listings', icon: PackageSearch },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
];

type AdminShellProps = {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

const AdminShell: React.FC<AdminShellProps> = ({ title, subtitle, actions, children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-4 shadow-card lg:sticky lg:top-24">
          <div className="mb-4 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 p-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Admin Workspace</p>
            <p className="mt-1 text-base font-bold">Control Center</p>
            <p className="mt-1 text-xs text-white/80">Manage catalog, users, operations</p>
          </div>

          <nav className="space-y-1.5">
            {ADMIN_NAV.map((item) => {
              const active = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                    active
                      ? 'bg-sky-50 text-sky-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  )}
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-500">HCI Tip</p>
            <p className="mt-1 text-xs text-slate-600">Keep actions near data tables and use clear status colors for faster decisions.</p>
          </div>
        </aside>

        <main className="space-y-5">
          <header className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Admin</p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">{title}</h1>
                <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
              </div>
              {actions}
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminShell;
