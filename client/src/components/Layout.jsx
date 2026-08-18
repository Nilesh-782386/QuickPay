import React from 'react';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 pb-24 sm:px-6 lg:px-8 xl:flex-row xl:pb-6">
        <Sidebar />
        <main className="flex-1 w-full max-w-full overflow-hidden">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
};

export default Layout;
