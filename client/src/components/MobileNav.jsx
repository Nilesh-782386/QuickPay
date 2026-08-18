import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';

const MobileNav = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path || (path === '/' && location.pathname === '/dashboard');

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/80 px-6 py-3 backdrop-blur-lg xl:hidden">
      <nav className="flex items-center justify-around">
        <Link
          to="/"
          className={`flex flex-col items-center gap-1 transition ${
            isActive('/') ? 'text-sky-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div
            className={`rounded-2xl p-2 transition ${
              isActive('/') ? 'bg-sky-100' : 'bg-transparent'
            }`}
          >
            <LayoutDashboard size={24} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">Dashboard</span>
        </Link>
      </nav>
    </div>
  );
};

export default MobileNav;