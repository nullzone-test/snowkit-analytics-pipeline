import { SnowflakeConnection } from './connection';
import pino from 'pino';

const logger = pino({ name: 'health' });

export interface HealthStatus {
  connected: boolean;
  latency: number;
  warehouse: string;
  role: string;
  timestamp: Date;
}

export class HealthCheck {
  private connection: SnowflakeConnection;

  constructor(connection: SnowflakeConnection) {
    this.connection = connection;
  }

  async check(): Promise<HealthStatus> {
    const start = Date.now();
    try {
      const rows = await this.connection.execute('SELECT CURRENT_WAREHOUSE(), CURRENT_ROLE()');
      const latency = Date.now() - start;

      const status: HealthStatus = {
        connected: true,
        latency,
        warehouse: rows[0]?.['CURRENT_WAREHOUSE()'] || 'unknown',
        role: rows[0]?.['CURRENT_ROLE()'] || 'unknown',
        timestamp: new Date(),
      };

      logger.info(status, 'Health check passed');
      return status;
    } catch (error) {
      logger.error({ error }, 'Health check failed');
      return {
        connected: false,
        latency: Date.now() - start,
        warehouse: 'unknown',
        role: 'unknown',
        timestamp: new Date(),
      };
    }
  }
}
