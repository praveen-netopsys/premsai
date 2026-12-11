import app from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { prisma } from './config/prisma.js';
import { inventoryRepository } from './modules/inventory/repository.js';

const server = app.listen(env.port, () => {
  const addressLabel =
    typeof env.port === 'string' && env.port.startsWith('\\\\')
      ? `named pipe ${env.port}`
      : `http://localhost:${env.port}`;
  logger.info(`Seaesta Backend API running on ${addressLabel}`);
});

// Background job: release expired inventory holds every 5 minutes
const holdCleanupTimer = setInterval(async () => {
  try {
    const released = await inventoryRepository.releaseExpiredHolds();
    if (released > 0) {
      logger.info(`Released ${released} expired inventory holds`);
    }
  } catch (err) {
    logger.error('Failed to release expired holds', { error: err.message });
  }
}, 5 * 60 * 1000);

async function shutdown() {
  clearInterval(holdCleanupTimer);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
