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
    const storesResult = await client.query('SELECT id, store_name FROM stores');
    const stores = storesResult.rows;

    if (stores.length === 0) {
      console.log('No stores found in the database. Please create a store first via the App.');
      return;
    }

    console.log(`Found ${stores.length} stores. Injecting deals into all of them...`);

    for (let store of stores) {
      // Active Deal
      const start = new Date(Date.now() - 43200000).toISOString().slice(0, 10);
      const end = new Date(Date.now() + 86400000 * 5).toISOString().slice(0, 10);
      await client.query(`INSERT INTO deals (store_id, name, type, claims, status, start_date, end_date, image) VALUES ($1, $2, 'BOGO 50% OFF', 12, 'active', $3, $4, 'https://images.unsplash.com/photo-1542826438-bd82f43e03b9')`, [store.id, `Special Promo - ${store.store_name}`, start, end]);

      // Past Deal
      const pastStart = new Date(Date.now() - 86400000 * 10).toISOString().slice(0, 10);
      const pastEnd = new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10);
      await client.query(`INSERT INTO deals (store_id, name, type, claims, status, start_date, end_date, image) VALUES ($1, $2, 'Flat ₹20 OFF', 34, 'past', $3, $4, 'https://images.unsplash.com/photo-1509440159596-0249088772ff')`, [store.id, `Flash Sale - ${store.store_name}`, pastStart, pastEnd]);
    }

    console.log(`✅ Successfully seeded Past & Active Deals directly into all ${stores.length} existing store(s) in Postgres!`);
  } catch(e) {
    console.error("Seeding Error:", e);
  } finally {
    client.release();
    pool.end();
  }
}
run();
