import React, { useEffect, useMemo, useState } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { expenseAPI, balanceAPI } from '../services/api';
import Navbar from '../components/Navbar';
import BalanceCard from '../components/BalanceCard';
import ExpenseTable from '../components/ExpenseTable';
import AddExpenseModal from '../components/AddExpenseModal';
import Button from '../components/Button';

const users = [
  { id: 1, name: 'Nilesh' },
  { id: 2, name: 'Yash' }
];

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState({ users: [], Nilesh: 0, Yash: 0 });
  const [modalOpen, setModalOpen] = useState(false);
  // settlements removed — balances computed from expenses only
  const [expenseState, setExpenseState] = useState({ loading: false, message: null });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [expenseResponse, balanceResponse] = await Promise.all([
        expenseAPI.getExpenses(),
        balanceAPI.getBalances(),
      ]);

      setExpenses(expenseResponse.data || []);
      setBalances(balanceResponse.data || { users: [], Nilesh: 0, Yash: 0 });
    } catch (error) {
      console.error('Unable to load dashboard data', error);
    }
  };

  const totalAmount = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const nileshBalance = Number(balances.Nilesh || 0);
  const yashBalance = Number(balances.Yash || 0);

  const netSummary = useMemo(() => {
    if (nileshBalance > 0) {
      return {
        label: `Yash owes Nilesh ₹${Math.abs(nileshBalance).toFixed(2)}`,
        description: 'Current settle-up direction',
        subtitle: 'Nilesh is in credit',
        color: 'bg-emerald-500',
      };
    }

    if (nileshBalance < 0) {
      return {
        label: `Nilesh owes Yash ₹${Math.abs(nileshBalance).toFixed(2)}`,
        description: 'Current settle-up direction',
        subtitle: 'Yash is in credit',
        color: 'bg-rose-500',
      };
    }

    return {
      label: "You're all settled up",
      description: 'No outstanding balance',
      subtitle: 'Ready for the next expense',
      color: 'bg-slate-400',
    };
  }, [nileshBalance]);

  const handleAddExpense = async (expense) => {
    setExpenseState({ loading: true, message: null });
    try {
      await expenseAPI.addExpense(expense);
      setExpenseState({ 
        loading: false, 
        message: { type: 'success', text: 'Expense added successfully.' } 
      });
      setModalOpen(false);
      await fetchData();
    } catch (error) {
      setExpenseState({ loading: false, message: { type: 'error', text: error.response?.data?.error || 'Unable to add expense.' } });
    }
  };



  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    
    try {
      await expenseAPI.deleteExpense(id);
      await fetchData();
    } catch (error) {
      console.error('Failed to delete expense', error);
      alert('Failed to delete expense');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Delete all expenses? This will reset balances back to ₹0.')) return;

    try {
      await expenseAPI.clearAllExpenses();
      await fetchData();
    } catch (error) {
      // show a simple alert for failure
      alert('Failed to reset history.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Navbar netSummary={netSummary} />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            <BalanceCard
              icon={DollarSign}
              title="Total expenses"
              amount={totalAmount.toFixed(2)}
              status="Updated in real time"
              accent="bg-sky-600"
            />
            <BalanceCard
              icon={ArrowUpRight}
              title="Nilesh balance"
              amount={Math.abs(nileshBalance).toFixed(2)}
              status={nileshBalance >= 0 ? 'Gets money' : 'Owes money'}
              accent={nileshBalance >= 0 ? 'bg-emerald-600' : 'bg-rose-600'}
            />
            <BalanceCard
              icon={ArrowDownRight}
              title="Yash balance"
              amount={Math.abs(yashBalance).toFixed(2)}
              status={yashBalance >= 0 ? 'Gets money' : 'Owes money'}
              accent={yashBalance >= 0 ? 'bg-emerald-600' : 'bg-rose-600'}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button onClick={handleClearAll} variant="outline" size="md" className="!rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50">
              Reset all
            </Button>
            <Button onClick={() => setModalOpen(true)} variant="primary" size="md">
              Add expense
            </Button>
          </div>

          <ExpenseTable expenses={expenses} onDelete={handleDeleteExpense} />
        </div>

        <div className="space-y-6">


          {/* Settlement history removed */}
        </div>
      </div>

      <AddExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleAddExpense}
        users={users}
        loading={expenseState.loading}
      />
    </div>
  );
};

export default Dashboard;
