import { Pipeline } from '../src/lib/pipeline';
import { SnowflakeConnection } from '../src/lib/connection';

jest.mock('../src/lib/connection');

describe('Pipeline', () => {
  let mockConnection: jest.Mocked<SnowflakeConnection>;

  beforeEach(() => {
    mockConnection = new SnowflakeConnection({
      account: 'test',
      username: 'test',
      warehouse: 'test',
      database: 'test',
    }) as jest.Mocked<SnowflakeConnection>;
  });

  it('should process batches correctly', async () => {
    const mockRows = Array.from({ length: 25 }, (_, i) => ({ id: i, value: `row_${i}` }));
    mockConnection.execute = jest.fn()
      .mockResolvedValueOnce(mockRows) // source query
      .mockResolvedValue([]); // insert queries

    const pipeline = new Pipeline(
      {
        name: 'test-pipeline',
        source: { database: 'DB', schema: 'RAW', table: 'EVENTS' },
        destination: { database: 'DB', schema: 'MARTS', table: 'AGG' },
        batchSize: 10,
        retryAttempts: 3,
        timeout: 30000,
      },
      mockConnection
    );

    const result = await pipeline.run();
    expect(result.rowsProcessed).toBe(25);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should throw on connection failure', async () => {
    mockConnection.execute = jest.fn().mockRejectedValue(new Error('Connection lost'));

    const pipeline = new Pipeline(
      {
        name: 'fail-pipeline',
        source: { database: 'DB', schema: 'RAW', table: 'EVENTS' },
        destination: { database: 'DB', schema: 'MARTS', table: 'AGG' },
        batchSize: 10,
        retryAttempts: 3,
        timeout: 30000,
      },
      mockConnection
    );

    await expect(pipeline.run()).rejects.toThrow('Connection lost');
  });
});
