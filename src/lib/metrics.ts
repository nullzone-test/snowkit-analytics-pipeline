import pino from 'pino';

const logger = pino({ name: 'metrics' });

interface RunRecord {
  timestamp: Date;
  rowsProcessed: number;
  duration: number;
  status: 'success' | 'failure';
}

export class MetricsCollector {
  private pipelineName: string;
  private batchCount: number = 0;
  private totalRows: number = 0;
  private runs: RunRecord[] = [];

  constructor(pipelineName: string) {
    this.pipelineName = pipelineName;
  }

  recordBatch(rowCount: number): void {
    this.batchCount++;
    this.totalRows += rowCount;
    logger.debug({ pipeline: this.pipelineName, batch: this.batchCount, rows: rowCount }, 'Batch processed');
  }

  recordRun(rowsProcessed: number, duration: number, status: 'success' | 'failure'): void {
    this.runs.push({
      timestamp: new Date(),
      rowsProcessed,
      duration,
      status,
    });
  }

  getStats(): { totalRuns: number; successRate: number; avgDuration: number; totalRows: number } {
    const successfulRuns = this.runs.filter((r) => r.status === 'success');
    const avgDuration = this.runs.length > 0
      ? this.runs.reduce((sum, r) => sum + r.duration, 0) / this.runs.length
      : 0;

    return {
      totalRuns: this.runs.length,
      successRate: this.runs.length > 0 ? successfulRuns.length / this.runs.length : 0,
      avgDuration,
      totalRows: this.totalRows,
    };
  }

  reset(): void {
    this.batchCount = 0;
    this.totalRows = 0;
    this.runs = [];
  }
}
