const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
// Load environment variables from server/.env so this script uses the same credentials as the app
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function applySchema() {
  try {
    const schemaPath = path.resolve(__dirname, '..', 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
    });

    console.log('Applying schema from', schemaPath);
    await connection.query(sql);

    // Ensure existing databases receive the new 'category' column without data loss
    try {
      const [rows] = await connection.query(`
        SELECT COUNT(*) AS cnt FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'expenses' AND COLUMN_NAME = 'category'
      `, [process.env.DB_NAME || 'quickpay_db']);

      if (rows && rows[0] && rows[0].cnt === 0) {
        console.log("Adding missing 'category' column to existing 'expenses' table...");
        await connection.query(`ALTER TABLE expenses ADD COLUMN category VARCHAR(100) NOT NULL DEFAULT 'Other'`);
        console.log("'category' column added.");
      } else {
        console.log("'category' column already present or could not be verified.");
      }
    } catch (err) {
      console.warn('Schema post-check warning:', err.message || err);
    }

    // Ensure split columns exist for custom split support
    try {
      const [splitCols] = await connection.query(`
        SELECT COLUMN_NAME FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'expenses' AND COLUMN_NAME IN ('split_type','nilesh_share','yash_share')
      `, [process.env.DB_NAME || 'quickpay_db']);

      const present = (splitCols || []).map(r => r.COLUMN_NAME);

      if (!present.includes('split_type')) {
        console.log("Adding 'split_type' column to 'expenses' table...");
        await connection.query(`ALTER TABLE expenses ADD COLUMN split_type VARCHAR(10) NOT NULL DEFAULT 'equal'`);
        console.log("'split_type' column added.");
      }

      if (!present.includes('nilesh_share')) {
        console.log("Adding 'nilesh_share' column to 'expenses' table...");
        await connection.query(`ALTER TABLE expenses ADD COLUMN nilesh_share DECIMAL(10,2) DEFAULT NULL`);
        console.log("'nilesh_share' column added.");
      }

      if (!present.includes('yash_share')) {
        console.log("Adding 'yash_share' column to 'expenses' table...");
        await connection.query(`ALTER TABLE expenses ADD COLUMN yash_share DECIMAL(10,2) DEFAULT NULL`);
        console.log("'yash_share' column added.");
      }

      // Backfill existing rows where shares are NULL to equal split
      console.log('Backfilling existing expenses to set equal shares where missing...');
      await connection.query(`UPDATE expenses SET split_type = 'equal', nilesh_share = amount/2, yash_share = amount/2 WHERE nilesh_share IS NULL OR yash_share IS NULL`);
      console.log('Backfill complete.');
    } catch (err) {
      console.warn('Schema split-columns post-check warning:', err.message || err);
    }

    console.log('Schema applied successfully.');
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error('Failed to apply schema:', err.message || err);
    process.exit(1);
  }
}

applySchema();
