import app from './app';
import { env } from './config/env';
import { prisma } from './config/db';

async function main() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (err) {
    console.error('❌ Failed to connect to database:', err);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`🚀 LMS Backend running on http://localhost:${env.port}`);
    console.log(`   Environment: ${env.nodeEnv}`);
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down...');
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}

main();
