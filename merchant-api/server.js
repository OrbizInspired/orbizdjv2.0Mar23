require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

const initDB = async () => {
  try {
    // 2. Build Scaled Multi-Tenant tables securely without dropping
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        mobile VARCHAR(20) UNIQUE NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS stores (
        id SERIAL PRIMARY KEY,
        store_name VARCHAR(255) NOT NULL,
        store_pic TEXT,
        website_id VARCHAR(255),
        location JSONB,
        master_category VARCHAR(100),
        sub_category VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS store_users (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        store_id INTEGER REFERENCES stores(id) ON DELETE CASCADE,
        role VARCHAR(50) NOT NULL, -- 'OWNER', 'MANAGER', 'ASSISTANT'
        UNIQUE(user_id, store_id)
      );

      CREATE TABLE IF NOT EXISTS deals (
        id SERIAL PRIMARY KEY,
        store_id INTEGER REFERENCES stores(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(100),
        claims INTEGER DEFAULT 0,
        status VARCHAR(50) DEFAULT 'active',
        start_date VARCHAR(255),
        end_date VARCHAR(255),
        image TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Scaled to Multi-Tenant DB Schemas: users, stores, store_users, deals');
  } catch (err) {
    console.error('❌ Database connection failed.', err.message);
  }
};

initDB();

app.get('/api/health', (req, res) => res.send('API is running.'));

// Auth/Login Route. Payload: { mobile }
app.post('/api/login', async (req, res) => {
  try {
    const { mobile } = req.body;
    let userResult = await pool.query('SELECT * FROM users WHERE mobile = $1', [mobile]);
    let userId;
    let user;

    if (userResult.rows.length === 0) {
      const insertUser = await pool.query('INSERT INTO users (mobile) VALUES ($1) RETURNING *', [mobile]);
      user = insertUser.rows[0];
      userId = user.id;
    } else {
      user = userResult.rows[0];
      userId = user.id;
    }

    // Fetch all permitted stores and user role context mapping
    const storesResult = await pool.query(`
      SELECT s.*, su.role 
      FROM stores s 
      JOIN store_users su ON s.id = su.store_id 
      WHERE su.user_id = $1
    `, [userId]);

    res.json({
      user,
      stores: storesResult.rows 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create Store (User becomes strictly mapped OWNER)
app.post('/api/store', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { user_id, store_name, store_pic, website_id, email, location, master_category, sub_category } = req.body;

    const storeRes = await client.query(
      `INSERT INTO stores (store_name, store_pic, website_id, location, master_category, sub_category, email) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [store_name, store_pic, website_id, JSON.stringify(location), master_category, sub_category, email]
    );
    const store = storeRes.rows[0];

    await client.query(
      `INSERT INTO store_users (user_id, store_id, role) VALUES ($1, $2, 'OWNER')`,
      [user_id, store.id]
    );

    await client.query('COMMIT');
    res.json({ ...store, role: 'OWNER' });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// Create Staff (Assistant/Manager Mapping)
app.post('/api/store/:id/staff', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const store_id = req.params.id;
    const { mobile, first_name, last_name, role } = req.body;

    let userRes = await client.query('SELECT id FROM users WHERE mobile = $1', [mobile]);
    let targetUserId;
    if (userRes.rows.length === 0) {
      const newUser = await client.query('INSERT INTO users (mobile, first_name, last_name) VALUES ($1, $2, $3) RETURNING id', [mobile, first_name, last_name]);
      targetUserId = newUser.rows[0].id;
    } else {
      targetUserId = userRes.rows[0].id;
    }

    await client.query(
      `INSERT INTO store_users (user_id, store_id, role) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id) DO UPDATE SET role = EXCLUDED.role`,
      [targetUserId, store_id, role]
    );

    await client.query('COMMIT');
    res.json({ success: true, message: `Staff natively authorized as ${role}` });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

// Update Identity User
app.put('/api/user/:id', async (req, res) => {
  try {
    const { first_name, last_name, email } = req.body;
    const result = await pool.query(
      `UPDATE users SET first_name = $1, last_name = $2, email = $3 WHERE id = $4 RETURNING *`,
      [first_name, last_name, email, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Store Profile Features
app.put('/api/store/:id', async (req, res) => {
  try {
    const { store_name, store_pic, website_id, email, location, master_category, sub_category } = req.body;
    const result = await pool.query(
      `UPDATE stores SET store_name=$1, store_pic=$2, website_id=$3, location=$4, master_category=$5, sub_category=$6, email=$7 WHERE id = $8 RETURNING *`,
      [store_name, store_pic, website_id, JSON.stringify(location), master_category, sub_category, email, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch Store Bounds Deals
app.get('/api/store/:storeId/deals', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, store_id, name, type, claims, status, start_date as start, end_date as end, image, created_at FROM deals WHERE store_id = $1 ORDER BY id DESC', [req.params.storeId]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Post Deal bounded entirely to internal Store Tenant ID
app.post('/api/store/:storeId/deals', async (req, res) => {
  try {
    const deal = req.body;
    const result = await pool.query(
      `INSERT INTO deals (store_id, name, type, claims, status, start_date, end_date, image) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, store_id, name, type, claims, status, start_date as start, end_date as end, image, created_at`,
      [req.params.storeId, deal.name, deal.type, deal.claims || 0, deal.status || 'active', deal.start, deal.end, deal.image]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sync Mass Deals update
app.put('/api/store/:storeId/deals', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const store_id = req.params.storeId;
    const dealsArray = req.body;
    
    await client.query('DELETE FROM deals WHERE store_id = $1', [store_id]);
    for (let deal of dealsArray) {
       await client.query(
        `INSERT INTO deals (store_id, name, type, claims, status, start_date, end_date, image) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [store_id, deal.name, deal.type, deal.claims || 0, deal.status || 'active', deal.start_date || deal.start, deal.end_date || deal.end, deal.image]
      );
    }
    await client.query('COMMIT');
    res.json({ success: true });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Scaled Multi-Tenant Backend API Server running on port ${PORT}`);
});
