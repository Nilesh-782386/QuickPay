const express = require('express');
const { body } = require('express-validator');
const { getBalances } = require('../controllers/balanceController');

const router = express.Router();

// Get the current balance state for Nilesh and Yash
router.get('/', getBalances);

// No settlement endpoints — balances are computed from expenses only

module.exports = router;