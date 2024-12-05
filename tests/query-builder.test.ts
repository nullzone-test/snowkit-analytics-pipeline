import { QueryBuilder } from '../src/lib/query-builder';

describe('QueryBuilder', () => {
  it('should build a simple select query', () => {
    const { sql, binds } = new QueryBuilder()
      .select('id', 'name', 'created_at')
      .from('ANALYTICS.RAW.USERS')
      .orderBy('created_at', 'DESC')
      .limit(100)
      .build();

    expect(sql).toBe('SELECT id, name, created_at FROM ANALYTICS.RAW.USERS ORDER BY created_at DESC LIMIT 100');
    expect(binds).toEqual([]);
  });

  it('should handle where clauses with bindings', () => {
    const { sql, binds } = new QueryBuilder()
      .select('*')
      .from('EVENTS')
      .where('status = ?', 'active')
      .build();

    expect(sql).toBe('SELECT * FROM EVENTS WHERE status = ?');
    expect(binds).toEqual(['active']);
  });
});
