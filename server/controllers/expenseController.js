const { validationResult } = require('express-validator');
const pool = require('../database/db');

const addExpense = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { description, amount, paidBy, category, splitType, nileshShare, yashShare } = req.body;
    console.debug('addExpense request body:', req.body);
    const descriptionText = (description || '').trim();
    const amountValue = Number(amount);
    const payerId = Number(paidBy);
    const categoryText = (category || '').trim();
    const splitTypeText = (splitType || 'equal').toString();
    const nileshShareValue = nileshShare !== undefined ? Number(nileshShare) : null;
    const yashShareValue = yashShare !== undefined ? Number(yashShare) : null;

    // Server-side validation
    if (![1, 2].includes(payerId)) {
      return res.status(400).json({ error: 'Invalid payer ID' });
    }

    if (isNaN(amountValue) || amountValue <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }

    if (!categoryText || categoryText.length > 100) {
      return res.status(400).json({ error: 'Category is required and must be 100 characters or fewer' });
    }

    // Validate split type and shares
    if (splitTypeText !== 'equal' && splitTypeText !== 'custom') {
      return res.status(400).json({ error: 'Invalid split type' });
    }

    let finalNileshShare = null;
    let finalYashShare = null;

    if (splitTypeText === 'equal') {
      // Backend authoritative equal split
      finalNileshShare = Number((amountValue / 2).toFixed(2));
      finalYashShare = Number((amountValue / 2).toFixed(2));
    } else {
      // custom: validate provided shares
      if (nileshShareValue === null || yashShareValue === null) {
        return res.status(400).json({ error: 'Custom split requires both shares' });
      }
      if (isNaN(nileshShareValue) || isNaN(yashShareValue)) {
        return res.status(400).json({ error: 'Shares must be valid numbers' });
      }
      if (nileshShareValue < 0 || yashShareValue < 0) {
        return res.status(400).json({ error: 'Shares must be non-negative' });
      }
      // Use a numeric tolerance to avoid floating point issues
      const sum = Number((nileshShareValue + yashShareValue).toFixed(2));
      if (Math.abs(sum - Number(amountValue.toFixed(2))) > 0.01) {
        return res.status(400).json({ error: 'Shares must add up to the total amount.' });
      }

      finalNileshShare = Number(nileshShareValue.toFixed(2));
      finalYashShare = Number(yashShareValue.toFixed(2));
    }

    try {
      const [result] = await pool.execute(
        'INSERT INTO expenses (description, amount, paid_by, category, split_type, nilesh_share, yash_share) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [descriptionText, amountValue, payerId, categoryText, splitTypeText, finalNileshShare, finalYashShare]
      );

      return res.status(201).json({
        expense: {
          id: result.insertId,
          description: descriptionText,
          amount: amountValue,
          paidBy: payerId,
          category: categoryText,
          splitType: splitTypeText,
          nileshShare: finalNileshShare,
          yashShare: finalYashShare
        }
      });
    } catch (insertErr) {
      // If DB doesn't yet have split columns, fall back to inserting without them
      if (insertErr && insertErr.code === 'ER_BAD_FIELD_ERROR') {
        console.warn('Insert fallback: DB missing split columns, inserting minimal row');
        const [result] = await pool.execute(
          'INSERT INTO expenses (description, amount, paid_by, category) VALUES (?, ?, ?, ?)',
          [descriptionText, amountValue, payerId, categoryText]
        );

        return res.status(201).json({
          expense: {
            id: result.insertId,
            description: descriptionText,
            amount: amountValue,
            paidBy: payerId,
            category: categoryText,
            splitType: 'equal',
            nileshShare: Number((amountValue / 2).toFixed(2)),
            yashShare: Number((amountValue / 2).toFixed(2))
          }
        });
      }
      throw insertErr;
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getExpenses = async (req, res) => {
  try {
    try {
      const [expenses] = await pool.execute(`
        SELECT
          e.id,
          e.description,
          e.amount,
          e.paid_by as paidBy,
          u.name AS paidByName,
          COALESCE(e.split_type, 'equal') AS splitType,
          COALESCE(e.nilesh_share, e.amount/2) AS nileshShare,
          COALESCE(e.yash_share, e.amount/2) AS yashShare,
          e.created_at AS createdAt,
          e.category as category
        FROM expenses e
        JOIN users u ON e.paid_by = u.id
        ORDER BY e.created_at DESC
      `);

      return res.json(expenses.map(r => ({
        ...r,
        amount: Number(r.amount),
        nileshShare: Number(Number(r.nileshShare).toFixed(2)),
        yashShare: Number(Number(r.yashShare).toFixed(2)),
      })));
    } catch (queryErr) {
      // Older DB without new columns — fall back to safe equal-split response
      if (queryErr && queryErr.code === 'ER_BAD_FIELD_ERROR') {
        console.warn('GetExpenses fallback: DB missing split columns, returning equal shares');
        const [rows] = await pool.execute(`
          SELECT
            e.id,
            e.description,
            e.amount,
            e.paid_by as paidBy,
            u.name AS paidByName,
            'equal' AS splitType,
            e.amount/2 AS nileshShare,
            e.amount/2 AS yashShare,
            e.created_at AS createdAt,
            e.category as category
          FROM expenses e
          JOIN users u ON e.paid_by = u.id
          ORDER BY e.created_at DESC
        `);

        return res.json(rows.map(r => ({
          ...r,
          // ensure numeric values are actual numbers
          amount: Number(r.amount),
          nileshShare: Number(Number(r.nileshShare).toFixed(2)),
          yashShare: Number(Number(r.yashShare).toFixed(2)),
        })));
      }
      throw queryErr;
    }
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute(
      'DELETE FROM expenses WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });

  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete expense'
    });
  }
};

const clearAllExpenses = async (req, res) => {
  try {
    // Delete all expenses (do not touch settlements — settlements removed from app)
    await pool.execute('DELETE FROM expenses');

    res.json({
      success: true,
      message: 'All history cleared successfully'
    });
  } catch (error) {
    console.error('Clear all history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear history'
    });
  }
};

module.exports = { addExpense, getExpenses, deleteExpense, clearAllExpenses };