const express = require('express');
const { body } = require('express-validator');
const { addExpense, getExpenses, deleteExpense, clearAllExpenses } = require('../controllers/expenseController');

const router = express.Router();

// Add expense between Nilesh and Yash
router.post('/', [
  body('description').trim().isLength({ min: 1 }).withMessage('Description is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be at least 0.01'),
  body('paidBy').isInt().withMessage('Valid payer ID required'),
  body('category').trim().isLength({ min: 1, max: 100 }).withMessage('Category is required')
], addExpense);

// Get all expenses
router.get('/', getExpenses);

// Delete single expense
router.delete('/:id', deleteExpense);

// Clear all history
router.delete('/', clearAllExpenses);

module.exports = router;