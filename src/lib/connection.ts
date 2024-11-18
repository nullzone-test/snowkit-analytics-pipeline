import snowflake from 'snowflake-sdk';
import { z } from 'zod';

const ConnectionConfigSchema = z.object({
  account: z.string(),
  username: z.string(),
  warehouse: z.string(),
  database: z.string(),
  schema: z.string().default('PUBLIC'),
  role: z.string().optional(),
  authenticator: z.enum(['snowflake', 'externalbrowser', 'oauth']).default('snowflake'),
});

export type ConnectionConfig = z.infer<typeof ConnectionConfigSchema>;

export class SnowflakeConnection {
  private connection: snowflake.Connection | null = null;
  private config: ConnectionConfig;

  constructor(config: ConnectionConfig) {
    this.config = ConnectionConfigSchema.parse(config);
  }

  async connect(): Promise<void> {
    this.connection = snowflake.createConnection({
      account: this.config.account,
      username: this.config.username,
      warehouse: this.config.warehouse,
      database: this.config.database,
      schema: this.config.schema,
      role: this.config.role,
      authenticator: this.config.authenticator,
    });

    return new Promise((resolve, reject) => {
      this.connection!.connect((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async execute(sql: string, binds?: any[]): Promise<any[]> {
    if (!this.connection) throw new Error('Not connected');

    return new Promise((resolve, reject) => {
      this.connection!.execute({
        sqlText: sql,
        binds: binds || [],
        complete: (err, stmt, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        },
      });
    });
  }

  async disconnect(): Promise<void> {
    if (!this.connection) return;
    return new Promise((resolve) => {
      this.connection!.destroy(() => resolve());
    });
  }

  get isConnected(): boolean {
    return this.connection !== null && this.connection.isUp();
  }
}
