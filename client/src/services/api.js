import axios from 'axios';

export const expenseAPI = {
  addExpense: (expenseData) => axios.post('/api/expenses', expenseData),
  getExpenses: () => axios.get('/api/expenses'),
  deleteExpense: (id) => axios.delete(`/api/expenses/${id}`),
  clearAllExpenses: () => axios.delete('/api/expenses'),
};

export const balanceAPI = {
  getBalances: () => axios.get('/api/balances'),
};