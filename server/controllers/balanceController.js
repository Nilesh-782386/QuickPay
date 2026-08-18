const pool = require('../database/db');
const { validationResult } = require('express-validator');

const getBalances = async (req, res) => {
  try {
    const [users] = await pool.execute('SELECT id, name FROM users ORDER BY id');
    let expenses;
    try {
      const [rows] = await pool.execute(`SELECT paid_by, amount, COALESCE(nilesh_share, amount/2) AS nileshShare, COALESCE(yash_share, amount/2) AS yashShare FROM expenses`);
      expenses = rows;
    } catch (err) {
      // Older DB without new columns — fall back to equal split (include amount)
      if (err && err.code === 'ER_BAD_FIELD_ERROR') {
        const [rows] = await pool.execute('SELECT amount, paid_by FROM expenses');
        expenses = rows.map(r => ({ paid_by: r.paid_by, amount: Number(r.amount), nileshShare: Number(r.amount) / 2, yashShare: Number(r.amount) / 2 }));
      } else {
        throw err;
      }
    }

    // Fixed 2-user logic
    let nileshNet = 0; // ID 1
    let yashNet = 0;   // ID 2

    expenses.forEach((expense) => {
      const payer = Number(expense.paid_by);
      const amt = Number(expense.amount) || 0;
      const nShare = Number(expense.nileshShare);
      const yShare = Number(expense.yashShare);

      if (payer === 1) {
        // Nilesh paid:
        // Nilesh net = amount - nileshShare
        // Yash net = -yashShare
        nileshNet += Number((amt - nShare).toFixed(2));
        yashNet += Number((0 - yShare).toFixed(2));
      } else {
        // Yash paid:
        // Yash net = amount - yashShare
        // Nilesh net = -nileshShare
        yashNet += Number((amt - yShare).toFixed(2));
        nileshNet += Number((0 - nShare).toFixed(2));
      }
    });

    res.json({
      Nilesh: Number(nileshNet.toFixed(2)),
      Yash: Number(yashNet.toFixed(2)),
      users
    });
  } catch (error) {
    console.error('Get balances error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
module.exports = { getBalances };