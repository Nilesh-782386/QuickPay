import React, { useState, useEffect } from 'react';
import Card, { CardContent } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { expenseAPI } from '../services/api';

const payers = [
  { id: 1, name: 'Nilesh' },
  { id: 2, name: 'Yash' }
];

const Expenses = () => {
  const defaultCategories = ['Food', 'Mess', 'Travel', 'Shopping', 'Other', 'Custom'];
  const [formData, setFormData] = useState({ description: '', amount: '', paidBy: 1, category: 'Other', customCategory: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const response = await expenseAPI.getExpenses();
      setExpenses(response.data || []);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      const categoryToSend = formData.category === 'Custom' || formData.category === 'custom' ? formData.customCategory.trim() : formData.category;
      await expenseAPI.addExpense({
        description: formData.description,
        amount: Number(formData.amount),
        paidBy: Number(formData.paidBy),
        category: categoryToSend
      });
      setMessage({ type: 'success', text: 'Expense added successfully.' });
      setFormData({ description: '', amount: '', paidBy: 1, category: 'Other', customCategory: '' });
      await loadExpenses();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Unable to add expense. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="page-heading">Add expense</h1>
              <p className="page-copy">Record a payment between Nilesh and Yash.</p>
            </div>
            <div className="inline-flex rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Balanced expense tracking for two users.
            </div>
          </div>
        </div>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-6">
                  <Input
                    label="Description"
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g. groceries, dinner, utilities"
                    required
                  />

                  <Input
                    label="Amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    name="amount"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Enter total amount"
                    required
                  />

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Paid by</label>
                    <select
                      className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      value={formData.paidBy}
                      onChange={(e) => setFormData({ ...formData, paidBy: Number(e.target.value) })}
                    >
                      {payers.map((payer) => (
                        <option key={payer.id} value={payer.id}>
                          {payer.name}
                        </option>
                      ))}
                    </select>
                  
                  <label className="block mt-4 text-sm font-medium text-slate-700 mb-2">Category</label>
                  <select
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {defaultCategories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  {formData.category === 'Custom' && (
                    <Input
                      label="Custom category"
                      type="text"
                      name="customCategory"
                      value={formData.customCategory}
                      onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                      placeholder="e.g. Utilities"
                    />
                  )}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-medium text-slate-700">Split summary</p>
                  <p className="mt-3 text-sm text-slate-600">The total amount is split evenly between Nilesh and Yash.</p>
                  <div className="mt-4 rounded-3xl bg-white px-4 py-4 text-sm text-slate-700 shadow-sm">
                    <p className="font-semibold">Each person pays half of the total.</p>
                  </div>
                </div>
              </div>

              {message && (
                <div className={`rounded-3xl p-4 text-sm ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {message.text}
                </div>
              )}

              <Button type="submit" loading={submitting} className="w-full lg:w-auto">
                Save expense
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Recent expenses</h2>
            {loading ? (
              <p className="text-sm text-slate-600">Loading expenses...</p>
            ) : expenses.length === 0 ? (
              <p className="text-sm text-slate-600">No expenses have been added yet.</p>
            ) : (
              <div className="space-y-4">
                {expenses.map((expense) => (
                  <div key={expense.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-slate-900">{expense.description}</p>
                        <p className="text-sm text-slate-500">Paid by {expense.paidByName} • {expense.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-slate-900">₹{Number(expense.amount).toFixed(2)}</p>
                        <p className="text-xs text-slate-500">Share ₹{Number(expense.share).toFixed(2)}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{new Date(expense.createdAt).toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                        <div className="mt-2">
                          <button onClick={async () => {
                            if (!window.confirm('Are you sure you want to delete this expense?')) return;
                            try {
                              await expenseAPI.deleteExpense(expense.id);
                              await loadExpenses();
                            } catch (err) {
                              console.error('Delete failed', err);
                              alert('Failed to delete expense');
                            }
                          }} className="text-rose-600 text-sm">Delete</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
  );
};

export default Expenses;
