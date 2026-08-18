(async () => {
  try {
    const postRes = await fetch('http://localhost:5000/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'Test Expense', amount: 100, paidBy: 1 })
    });
    console.log('POST /api/expenses ->', await postRes.json());

    const expensesRes = await fetch('http://localhost:5000/api/expenses');
    console.log('GET /api/expenses ->', await expensesRes.json());

    const balancesRes = await fetch('http://localhost:5000/api/balances');
    console.log('GET /api/balances ->', await balancesRes.json());
  } catch (err) {
    console.error('Smoke test failed:', err);
    process.exit(1);
  }
})();
