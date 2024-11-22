import { z } from 'zod';
import { SnowflakeConnection } from './connection';
import { MetricsCollector } from './metrics';
import pino from 'pino';

const logger = pino({ name: 'pipeline' });

export const PipelineConfigSchema = z.object({
  name: z.string(),
  schedule: z.string().optional(),
  source: z.object({
    database: z.string(),
    schema: z.string(),
    table: z.string(),
  }),
  destination: z.object({
    database: z.string(),
    schema: z.string(),
    table: z.string(),
  }),
  transform: z.string().optional(),
  batchSize: z.number().default(10000),
  retryAttempts: z.number().default(3),
  timeout: z.number().default(300000),
});

export type PipelineConfig = z.infer<typeof PipelineConfigSchema>;

export class Pipeline {
  private config: PipelineConfig;
  private connection: SnowflakeConnection;
  private metrics: MetricsCollector;

  constructor(config: PipelineConfig, connection: SnowflakeConnection) {
    this.config = PipelineConfigSchema.parse(config);
    this.connection = connection;
    this.metrics = new MetricsCollector(config.name);
  }

  async run(): Promise<{ rowsProcessed: number; duration: number }> {
    const startTime = Date.now();
    logger.info({ pipeline: this.config.name }, 'Pipeline started');

    try {
      const sourceQuery = this.buildSourceQuery();
      const rows = await this.connection.execute(sourceQuery);

      let processed = 0;
      for (let i = 0; i < rows.length; i += this.config.batchSize) {
        const batch = rows.slice(i, i + this.config.batchSize);
        await this.processBatch(batch);
        processed += batch.length;
        this.metrics.recordBatch(batch.length);
      }

      const duration = Date.now() - startTime;
      this.metrics.recordRun(processed, duration, 'success');
      logger.info({ pipeline: this.config.name, rowsProcessed: processed, duration }, 'Pipeline completed');

      return { rowsProcessed: processed, duration };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.metrics.recordRun(0, duration, 'failure');
      logger.error({ pipeline: this.config.name, error }, 'Pipeline failed');
      throw error;
    }
  }

  private buildSourceQuery(): string {
    const { database, schema, table } = this.config.source;
    const base = `SELECT * FROM ${database}.${schema}.${table}`;
    return this.config.transform || base;
  }

  private async processBatch(batch: any[]): Promise<void> {
    const { database, schema, table } = this.config.destination;
    const columns = Object.keys(batch[0]);
    const placeholders = columns.map(() => '?').join(', ');

    for (const row of batch) {
      await this.connection.execute(
        `INSERT INTO ${database}.${schema}.${table} (${columns.join(', ')}) VALUES (${placeholders})`,
        columns.map((col) => row[col])
      );
    }
  }

  get name(): string {
    return this.config.name;
  }
}
