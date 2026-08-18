const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');

(async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'quickpay_db',
      multipleStatements: true
    });

    const [rows] = await connection.query(
      `SELECT COUNT(*) AS cnt FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'expenses' AND COLUMN_NAME = 'category'`,
      [process.env.DB_NAME || 'quickpay_db']
    );

    if (rows && rows[0] && rows[0].cnt === 0) {
      console.log("Adding 'category' column to 'expenses' table...");
      await connection.query("ALTER TABLE expenses ADD COLUMN category VARCHAR(100) NOT NULL DEFAULT 'Other'");
      console.log("'category' column added.");
    } else {
      console.log("'category' column already exists, nothing to do.");
    }

    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error('Failed to update schema:', err.message || err);
    process.exit(1);
  }
})();
