// Balance simplification utility
// Receives net balances for users and returns a minimal transaction list.

function simplifyBalances(balances) {
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([userId, amount]) => {
    const value = Number(amount);
    if (value > 0.01) {
      creditors.push({ userId: parseInt(userId, 10), amount: Number(value.toFixed(2)) });
    } else if (value < -0.01) {
      debtors.push({ userId: parseInt(userId, 10), amount: Number((-value).toFixed(2)) });
    }
  });

  // Order largest balances first for a simpler greedy settlement.
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;
  const transactions = [];

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];
    const amount = Math.min(creditor.amount, debtor.amount);

    transactions.push({
      from: debtor.userId,
      to: creditor.userId,
      amount: Math.round(amount * 100) / 100
    });

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount < 0.01) i += 1;
    if (debtor.amount < 0.01) j += 1;
  }

  return transactions;
}

module.exports = { simplifyBalances };