require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

async function run() {
  try {
    const users = await pool.query('SELECT * FROM users');
    console.log('USERS:', users.rows);

    const stores = await pool.query('SELECT * FROM stores');
    console.log('STORES:', stores.rows);

    const storeUsers = await pool.query('SELECT * FROM store_users');
    console.log('STORE_USERS:', storeUsers.rows);

    const deals = await pool.query('SELECT * FROM deals');
    console.log('DEALS:', deals.rows);
  } catch(e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
run();
