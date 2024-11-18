import { SnowflakeConnection } from './connection';

export class QueryBuilder {
  private parts: string[] = [];
  private bindings: any[] = [];

  select(...columns: string[]): this {
    this.parts.push(`SELECT ${columns.length > 0 ? columns.join(', ') : '*'}`);
    return this;
  }

  from(table: string): this {
    this.parts.push(`FROM ${table}`);
    return this;
  }

  where(condition: string, ...values: any[]): this {
    this.parts.push(`WHERE ${condition}`);
    this.bindings.push(...values);
    return this;
  }

  orderBy(column: string, direction: 'ASC' | 'DESC' = 'ASC'): this {
    this.parts.push(`ORDER BY ${column} ${direction}`);
    return this;
  }

  limit(n: number): this {
    this.parts.push(`LIMIT ${n}`);
    return this;
  }

  build(): { sql: string; binds: any[] } {
    return {
      sql: this.parts.join(' '),
      binds: this.bindings,
    };
  }

  async execute(connection: SnowflakeConnection): Promise<any[]> {
    const { sql, binds } = this.build();
    return connection.execute(sql, binds);
  }
}
