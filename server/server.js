const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const app = require('./app');
const pool = require('./database/db');

async function startServer() {
  const port = parseInt(process.env.PORT, 10) || 5000;
  
  try {
    // 1. Verify Database Connection
    try {
      const connection = await pool.getConnection();
      console.log('✅ [Database]: Connection established successfully');
      connection.release();
    } catch (dbError) {
      console.error('❌ [Database]: Connection failed:', dbError.message);
      process.exit(1);
    }

    // 2. Start Listener on authoritative port
    const server = app.listen(port, () => {
      console.log(`🚀 [Server]: Started on http://localhost:${port}`);
      console.log(`📡 [Mode]: ${process.env.NODE_ENV || 'development'}`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ [Server]: Port ${port} is already in use.`);
      } else {
        console.error('❌ [Server]: Server error:', err.message);
      }
      process.exit(1);
    });

    // 3. Graceful Shutdown Handling
    const shutdown = (signal) => {
      console.log(`\nCleanup initiated via ${signal}...`);
      server.close(() => {
        console.log('🛑 [Server]: Connections closed');
        pool.end(() => {
          console.log('📦 [Database]: Pool closed');
          process.exit(0);
        });
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (err) {
    console.error('💥 [Critical]: Startup failed:', err.message);
    process.exit(1);
  }
}

startServer();