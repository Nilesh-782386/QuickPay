import React, { useState, useEffect } from 'react';
import Card, { CardContent } from '../components/Card';
import { balanceAPI } from '../services/api';

const Balances = () => {
  const [balances, setBalances] = useState({ users: [], Nilesh: 0, Yash: 0 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadBalances();
  }, []);

  const loadBalances = async () => {
    try {
      const response = await balanceAPI.getBalances();
      setBalances(response.data || { users: [], Nilesh: 0, Yash: 0 });
    } catch (error) {
      console.error('Error loading balances:', error);
    } finally {
      setLoading(false);
    }
  };

  // Settlement functionality removed; balances are computed from expenses only.

  const nileshBalance = Number(balances.Nilesh || 0);

  const userMap = (balances.users || []).reduce((map, user) => {
    map[user.id] = user.name;
    return map;
  }, {});

  const netMessage = (() => {
    if (!Number.isFinite(nileshBalance)) return '';
    if (nileshBalance === 0) return "You're all settled up";
    if (nileshBalance > 0) return `Yash owes Nilesh ₹${Math.abs(nileshBalance).toFixed(2)}`;
    return `Nilesh owes Yash ₹${Math.abs(nileshBalance).toFixed(2)}`;
  })();

  return (
    <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="page-heading">Balances</h1>
              <p className="page-copy">View the current net position between Nilesh and Yash.</p>
            </div>
            {/* tagline removed */}
          </div>
        </div>

        <Card>
          <CardContent>
            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-4">Net summary</h2>
                {loading ? (
                  <p className="text-sm text-slate-600">Loading balances...</p>
                ) : (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <p className="text-lg font-semibold text-slate-900">{netMessage}</p>
                  </div>
                )}
              </div>

              {/* Quick settle removed — balances are computed from expenses only */}
            </div>
          </CardContent>
        </Card>

        {/* Suggested settlements removed — show net message above */}
      </div>
  );
};

export default Balances;
