import React from 'react';

const Navbar = ({ netSummary }) => {
  return (
    <nav className="flex items-center justify-between rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm xl:p-5">
      <div className="flex items-center gap-2 xl:hidden">
        <div className="h-8 w-8 rounded-xl bg-blue-600" />
          <span className="text-xl font-bold text-slate-900 tracking-tight">QuickSplit</span>
      </div>
      <div className="flex items-center gap-4">
         {netSummary && (
           <div className="items-center gap-2 rounded-2xl bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 flex">
             <div className={`h-2 w-2 rounded-full ${netSummary.color}`} />
             {netSummary.label}
           </div>
         )}
      </div>
    </nav>
  );
};

export default Navbar;