import React from 'react';
import { Trash2 } from 'lucide-react';

const ExpenseTable = ({ expenses = [], onDelete }) => {
  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900 mb-6">Recent expenses</h2>
      <div className="space-y-4">
        {expenses.length === 0 ? (
          <p className="text-sm text-slate-600 italic">No expenses recorded yet.</p>
        ) : (
          expenses.map((expense) => (
            <div key={expense.id} className="group flex items-center justify-between border-b border-slate-100 pb-4 transition-colors hover:bg-slate-50/50 -mx-2 px-2 rounded-2xl last:border-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{expense.description}</p>
                <p className="truncate text-xs text-slate-500 font-medium">Paid by {expense.paidByName} • {expense.category}</p>
                <p className="mt-1 text-xs text-slate-500">{
                  (() => {
                    const amt = Number(expense.amount) || 0;
                    const nShareRaw = expense.nileshShare;
                    const yShareRaw = expense.yashShare;
                    const nShare = Number(nShareRaw);
                    const yShare = Number(yShareRaw);
                    const nDisplay = Number.isFinite(nShare) ? nShare.toFixed(2) : (amt / 2).toFixed(2);
                    const yDisplay = Number.isFinite(yShare) ? yShare.toFixed(2) : (amt / 2).toFixed(2);
                    return (
                      <>{expense.splitType === 'custom' ? 'Custom' : 'Equal'} — Nilesh ₹{nDisplay} · Yash ₹{yDisplay}</>
                    );
                  })()
                }</p>
              </div>
              <div className="ml-4 flex items-center gap-3 sm:gap-6">
                <div className="text-right">
                  <p className="text-base font-bold text-slate-900 sm:text-lg">₹{Number(expense.amount).toFixed(2)}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{new Date(expense.createdAt).toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                </div>
                <button
                  onClick={() => {
                    if (!window.confirm('Delete this expense? This action cannot be undone.')) return;
                    onDelete(expense.id);
                  }}
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none"
                  title="Delete expense"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ExpenseTable;