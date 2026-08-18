import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ChevronRight } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
];

const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] xl:flex xl:w-80 shrink-0 flex-col gap-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-sky-600 to-blue-500 text-lg font-bold text-white shadow-lg shadow-sky-500/20">
          Q
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400">QuickSplit</p>
          <p className="text-lg font-semibold text-slate-900">Finance dashboard</p>
        </div>
      </div>

      <nav className="space-y-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || (item.path === '/' && location.pathname === '/dashboard');
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center justify-between rounded-3xl px-5 py-4 text-sm font-semibold transition ${
                isActive ? 'bg-sky-50 text-sky-700 shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 group-hover:bg-slate-200">
                  <Icon size={18} />
                </span>
                <span>{item.label}</span>
              </div>
              <ChevronRight size={18} className="text-slate-400" />
            </Link>
          );
        })}
      </nav>

      {/* Sidebar tagline removed per UX update */}
    </aside>
  );
};

export default Sidebar;
