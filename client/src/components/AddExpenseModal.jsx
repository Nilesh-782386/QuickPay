import React, { useEffect, useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AddExpenseModal = ({
  open,
  onClose,
  onCreate,
  users = [],
  loading
}) => {
  const defaultCategories = ['Food', 'Mess', 'Travel', 'Shopping', 'Other', 'Custom'];
  const [formValues, setFormValues] = useState({ description: '', amount: '', paidBy: users[0]?.id || 1, category: 'Other', customCategory: '', splitType: 'equal', nileshShare: '', yashShare: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setFormValues({ description: '', amount: '', paidBy: users[0]?.id || 1, category: 'Other', customCategory: '', splitType: 'equal', nileshShare: '', yashShare: '' });
      setError('');
    }
  }, [open, users]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const categoryToSend = formValues.category === 'Custom' || formValues.category === 'custom' ? formValues.customCategory.trim() : formValues.category;
    const amountValue = Number(formValues.amount);
    if (isNaN(amountValue) || amountValue <= 0 || !categoryToSend) {
      setError('Please enter a valid amount and category.');
      return;
    }

    // Validate split inputs
    if (formValues.splitType === 'custom') {
      const nShare = Number(formValues.nileshShare);
      const yShare = Number(formValues.yashShare);
      if (isNaN(nShare) || isNaN(yShare) || nShare < 0 || yShare < 0) {
        setError('Shares must be non-negative numbers.');
        return;
      }
      if (Math.abs((nShare + yShare) - amountValue) > 0.01) {
        setError(`Shares must add up to the total amount.`);
        return;
      }
    }

    setError('');
    await onCreate({
      description: formValues.description,
      amount: amountValue,
      paidBy: Number(formValues.paidBy),
      category: categoryToSend,
      splitType: formValues.splitType,
      nileshShare: formValues.splitType === 'custom' ? Number(formValues.nileshShare) : undefined,
      yashShare: formValues.splitType === 'custom' ? Number(formValues.yashShare) : undefined,
    });
  };

  const splitAmount = formValues.amount ? (Number(formValues.amount) / 2).toFixed(2) : '0.00';
  const nShareDisplay = formValues.nileshShare !== '' ? Number(formValues.nileshShare).toFixed(2) : '—';
  const yShareDisplay = formValues.yashShare !== '' ? Number(formValues.yashShare).toFixed(2) : '—';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-sm transition-opacity duration-200"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-2xl max-h-[80vh] overflow-auto rounded-[32px] bg-white shadow-2xl transform transition-all duration-150"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-400">New expense</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Add payment details</h2>
              </div>
              <button onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-3xl bg-slate-100 text-slate-600 transition hover:bg-slate-200">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-6 px-6 py-6 sm:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-5">
                <label className="block text-sm font-semibold text-slate-700">Description</label>
                <input
                  value={formValues.description}
                  onChange={(e) => setFormValues({ ...formValues, description: e.target.value })}
                  placeholder="e.g. Utilities, groceries"
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <label className="block text-sm font-semibold text-slate-700">Amount</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formValues.amount}
                  onChange={(e) => {
                    const val = e.target.value;
                    const amt = Number(val);
                    if (formValues.splitType === 'custom') {
                      // If one share is already set, keep that and auto-calc the other
                      const n = formValues.nileshShare !== '' ? Number(formValues.nileshShare) : null;
                      const y = formValues.yashShare !== '' ? Number(formValues.yashShare) : null;
                      if (n !== null && !isNaN(n)) {
                        const newY = Number((amt - n).toFixed(2));
                        setFormValues({ ...formValues, amount: val, yashShare: (newY >= 0 ? String(newY) : '0.00') });
                      } else if (y !== null && !isNaN(y)) {
                        const newN = Number((amt - y).toFixed(2));
                        setFormValues({ ...formValues, amount: val, nileshShare: (newN >= 0 ? String(newN) : '0.00') });
                      } else {
                        setFormValues({ ...formValues, amount: val });
                      }
                    } else {
                      setFormValues({ ...formValues, amount: val });
                    }
                  }}
                  placeholder="₹0.00"
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <label className="block text-sm font-semibold text-slate-700">Paid by</label>
                <select
                  name="paidBy"
                  value={formValues.paidBy}
                  onChange={(e) => setFormValues({ ...formValues, paidBy: Number(e.target.value) })}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-4 text-slate-900 outline-none focus:border-blue-500"
                >
                  <option value="">Select payer</option>

                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>

                <label className="block mt-4 text-sm font-semibold text-slate-700">Category</label>
                <select
                  name="category"
                  value={formValues.category}
                  onChange={(e) => setFormValues({ ...formValues, category: e.target.value })}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                >
                  {defaultCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                {formValues.category === 'Custom' && (
                  <input
                    value={formValues.customCategory}
                    onChange={(e) => setFormValues({ ...formValues, customCategory: e.target.value })}
                    placeholder="Enter custom category"
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none"
                  />
                )}

                <label className="block mt-4 text-sm font-semibold text-slate-700">Split type</label>
                <div className="mt-2 flex gap-3">
                  <label className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2 ${formValues.splitType === 'equal' ? 'bg-slate-100' : 'bg-white'}`}>
                    <input type="radio" name="splitType" value="equal" checked={formValues.splitType === 'equal'} onChange={() => setFormValues({ ...formValues, splitType: 'equal' })} />
                    <span className="text-sm">Equal (50/50)</span>
                  </label>
                  <label className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2 ${formValues.splitType === 'custom' ? 'bg-slate-100' : 'bg-white'}`}>
                    <input type="radio" name="splitType" value="custom" checked={formValues.splitType === 'custom'} onChange={() => setFormValues({ ...formValues, splitType: 'custom' })} />
                    <span className="text-sm">Custom</span>
                  </label>
                </div>

                {formValues.splitType === 'custom' && (
                  <div className="mt-3 space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">Nilesh's share</label>
                      <input type="number" min="0" step="0.01" value={formValues.nileshShare} onChange={(e) => {
                        const v = e.target.value;
                        const num = Number(v);
                        // auto-calc opposite share when possible
                        if (formValues.amount && !isNaN(Number(formValues.amount))) {
                          const amt = Number(formValues.amount);
                          const y = Number((amt - (isNaN(num) ? 0 : num)).toFixed(2));
                          setFormValues({ ...formValues, nileshShare: v, yashShare: (y >= 0 ? String(y) : '0.00') });
                        } else {
                          setFormValues({ ...formValues, nileshShare: v });
                        }
                      }} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">Yash's share</label>
                      <input type="number" min="0" step="0.01" value={formValues.yashShare} onChange={(e) => {
                        const v = e.target.value;
                        const num = Number(v);
                        if (formValues.amount && !isNaN(Number(formValues.amount))) {
                          const amt = Number(formValues.amount);
                          const n = Number((amt - (isNaN(num) ? 0 : num)).toFixed(2));
                          setFormValues({ ...formValues, yashShare: v, nileshShare: (n >= 0 ? String(n) : '0.00') });
                        } else {
                          setFormValues({ ...formValues, yashShare: v });
                        }
                      }} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none" />
                    </div>
                    <p className="text-sm text-slate-600">Shares: ₹{nShareDisplay} / ₹{formValues.amount ? Number(formValues.amount).toFixed(2) : '0.00'}</p>
                  </div>
                )}

                {error && <p className="text-sm text-rose-600">{error}</p>}
              </div>

              <div className="rounded-[32px] border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center gap-3 rounded-3xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-4 text-white shadow-lg shadow-cyan-500/20">
                  <PlusCircle size={24} />
                  <div>
                    <p className="text-sm font-semibold">Split preview</p>
                    <p className="text-sm text-slate-100/90">Even split between Nilesh and Yash</p>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  <div className="rounded-3xl bg-white p-4 shadow-sm">
                    <p className="text-sm text-slate-500">Each pays</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900">₹{splitAmount}</p>
                  </div>
                  <div className="rounded-3xl bg-white p-4 shadow-sm">
                    <p className="text-sm text-slate-500">Selected payer</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{users.find((user) => user.id === formValues.paidBy)?.name || 'Nilesh'}</p>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{loading ? 'Adding expense...' : 'Add expense'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddExpenseModal;
