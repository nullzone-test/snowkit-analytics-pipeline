import { Pipeline, PipelineConfig } from '../lib/pipeline';
import { SnowflakeConnection } from '../lib/connection';
import pino from 'pino';

const logger = pino({ name: 'pipeline-runner' });

async function main() {
  const config: PipelineConfig = {
    name: process.argv[2] || 'default',
    source: {
      database: process.env.SF_DATABASE || 'ANALYTICS',
      schema: process.env.SF_SCHEMA || 'RAW',
      table: process.env.SF_SOURCE_TABLE || 'EVENTS',
    },
    destination: {
      database: process.env.SF_DATABASE || 'ANALYTICS',
      schema: 'MARTS',
      table: process.env.SF_DEST_TABLE || 'EVENTS_AGGREGATED',
    },
    batchSize: parseInt(process.env.BATCH_SIZE || '10000'),
    retryAttempts: 3,
    timeout: 300000,
  };

  const connection = new SnowflakeConnection({
    account: process.env.SNOWFLAKE_ACCOUNT || '',
    username: process.env.SNOWFLAKE_USER || '',
    warehouse: process.env.SNOWFLAKE_WAREHOUSE || 'COMPUTE_WH',
    database: config.source.database,
    schema: config.source.schema,
  });

  try {
    await connection.connect();
    const pipeline = new Pipeline(config, connection);
    const result = await pipeline.run();
    logger.info(result, 'Pipeline completed successfully');
  } catch (error) {
    logger.error({ error }, 'Pipeline execution failed');
    process.exit(1);
  } finally {
    await connection.disconnect();
  }
}

main();
