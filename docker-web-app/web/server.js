const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 3000;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://myuser:mypassword@postgres:5432/mydb',
});

// Test database connection
async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('Database connected successfully');
    client.release();
  } catch (err) {
    console.error('Database connection error:', err.message);
  }
}

// Create table if not exists
async function initializeDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visits (
        id SERIAL PRIMARY KEY,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ip_address VARCHAR(45)
      )
    `);
    console.log('Database initialized');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

// Middleware
app.use(express.static('public'));
app.use(express.json());

// Routes
app.get('/', async (req, res) => {
  try {
    // Log the visit
    await pool.query(
      'INSERT INTO visits (ip_address) VALUES ($1)',
      [req.ip]
    );

    // Get total visits
    const result = await pool.query('SELECT COUNT(*) as count FROM visits');
    const visitCount = result.rows[0].count;

    // Simple HTML response
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Docker Web App</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              justify-content: center;
            }
            .container {
              background: rgba(255, 255, 255, 0.1);
              padding: 30px;
              border-radius: 10px;
              backdrop-filter: blur(10px);
            }
            h1 {
              color: #fff;
              text-align: center;
            }
            .stats {
              background: rgba(255, 255, 255, 0.2);
              padding: 20px;
              border-radius: 5px;
              margin: 20px 0;
            }
            .services {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
              gap: 20px;
              margin-top: 30px;
            }
            .service {
              background: rgba(255, 255, 255, 0.1);
              padding: 15px;
              border-radius: 5px;
              text-align: center;
            }
            a {
              color: #fff;
              text-decoration: none;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🚀 Docker Web Application</h1>
            <p>This is a simple web application running in Docker containers.</p>
            
            <div class="stats">
              <h2>📊 Statistics</h2>
              <p><strong>Total Visits:</strong> ${visitCount}</p>
              <p><strong>Your IP:</strong> ${req.ip}</p>
              <p><strong>Server Time:</strong> ${new Date().toLocaleString()}</p>
            </div>

            <div class="services">
              <div class="service">
                <h3>🌐 Web App</h3>
                <p>Node.js + Express</p>
                <p>Port: 3000</p>
              </div>
              <div class="service">
                <h3>🐘 Database</h3>
                <p>PostgreSQL 15</p>
                <p>Port: 5432</p>
              </div>
              <div class="service">
                <h3>🔧 Status</h3>
                <p>✅ Database: Connected</p>
                <p>✅ Web Server: Running</p>
              </div>
            </div>

            <div style="margin-top: 30px; text-align: center;">
              <p>Built with Docker Compose | 
                <a href="/api/visits">View API</a> | 
                <a href="/api/health">Health Check</a>
              </p>
            </div>
          </div>
        </body>
      </html>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading page');
  }
});

// API Routes
app.get('/api/visits', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM visits ORDER BY timestamp DESC LIMIT 10'
    );
    res.json({
      total: result.rowCount,
      visits: result.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'healthy',
      services: {
        database: 'connected',
        web_server: 'running',
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    res.status(500).json({
      status: 'unhealthy',
      error: err.message
    });
  }
});

// Initialize and start server
async function startServer() {
  await testConnection();
  await initializeDatabase();
  
  app.listen(port, () => {
    console.log(`Web app listening at http://localhost:${port}`);
  });
}

startServer();