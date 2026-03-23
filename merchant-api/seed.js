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
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create Dummy User
    const resUser = await client.query(`INSERT INTO users (mobile, first_name, last_name) VALUES ('9999999999', 'Demo', 'Owner') ON CONFLICT (mobile) DO UPDATE SET mobile=EXCLUDED.mobile RETURNING *`);
    const userId = resUser.rows[0].id;

    // Create Dummy Store
    const resStore = await client.query(`INSERT INTO stores (store_name, store_pic, location, master_category, sub_category) VALUES ('Demo Bakery & Cafe', 'https://images.unsplash.com/photo-1555507036-ab1e4006c12e', '{"city":"Pune","state":"Maharashtra","pin":"411001", "address": "Demo Address"}', 'Food', 'Cafe') RETURNING *`);
    const storeId = resStore.rows[0].id;

    // Associate
    await client.query(`INSERT INTO store_users (user_id, store_id, role) VALUES ($1, $2, 'OWNER') ON CONFLICT DO NOTHING`, [userId, storeId]);

    // Create active deal
    const start = new Date(Date.now() - 43200000).toISOString().slice(0, 10);
    const end = new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10);
    
    await client.query(`INSERT INTO deals (store_id, name, type, claims, status, start_date, end_date, image) VALUES ($1, 'Spicy Carrot Cake Combo', 'BOGO 50% OFF', 12, 'active', $2, $3, 'https://images.unsplash.com/photo-1542826438-bd82f43e03b9')`, [storeId, start, end]);

    // Create past deal
    const pastStart = new Date(Date.now() - 86400000 * 10).toISOString().slice(0, 10);
    const pastEnd = new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10);
    
    await client.query(`INSERT INTO deals (store_id, name, type, claims, status, start_date, end_date, image) VALUES ($1, 'Whole Wheat Buns 3-Pack', 'Flat ₹20 OFF', 34, 'past', $2, $3, 'https://images.unsplash.com/photo-1509440159596-0249088772ff')`, [storeId, pastStart, pastEnd]);

    await client.query('COMMIT');
    console.log('✅ Successfully seeded Full Mock Infrastructure with Deals mapped safely!');
  } catch(e) {
    await client.query('ROLLBACK');
    console.error("Seeding Error:", e);
  } finally {
    client.release();
    pool.end();
  }
}
run();
