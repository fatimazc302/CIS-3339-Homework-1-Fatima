// Load configuration (and the .env file) before anything else.
import { config } from './config.js';
import { createApp } from './app.js';
import { connectToDatabase, disconnectFromDatabase, isDatabaseReady } from './db.js';

const app = createApp({ distDir: config.distDir, isDatabaseReady });

const server = app.listen(config.port, () => {
  console.log(`Student Management System running at http://localhost:${config.port}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} is already in use. Stop the other process or change PORT in .env.`);
  } else {
    console.error('Server error:', error);
  }
  process.exit(1);
});

connectToDatabase(config.mongodbUri);

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${signal} received. Shutting down...`);
  server.close();
  try {
    await disconnectFromDatabase();
  } finally {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
