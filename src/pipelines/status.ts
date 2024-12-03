import { SnowflakeConnection } from '../lib/connection';
import { HealthCheck } from '../lib/health';
import pino from 'pino';

const logger = pino({ name: 'pipeline-status' });

async function main() {
  const connection = new SnowflakeConnection({
    account: process.env.SNOWFLAKE_ACCOUNT || '',
    username: process.env.SNOWFLAKE_USER || '',
    warehouse: process.env.SNOWFLAKE_WAREHOUSE || 'COMPUTE_WH',
    database: process.env.SF_DATABASE || 'ANALYTICS',
    schema: 'PUBLIC',
  });

  try {
    await connection.connect();
    const health = new HealthCheck(connection);
    const status = await health.check();
    console.log(JSON.stringify(status, null, 2));
  } catch (error) {
    logger.error({ error }, 'Status check failed');
    process.exit(1);
  } finally {
    await connection.disconnect();
  }
}

main();
