# @snowkit/analytics-pipeline

A lightweight, type-safe analytics pipeline toolkit for Snowflake data warehouses. Build reliable ETL pipelines with built-in health checks, metrics collection, and deployment automation.

## Features

- **Type-safe pipeline configuration** — Zod schemas validate your config at runtime
- **Batch processing** — Configurable batch sizes for optimal Snowflake loading
- **Health monitoring** — Built-in connection health checks with latency tracking
- **Metrics collection** — Track pipeline runs, success rates, and throughput
- **Query builder** — Fluent API for building parameterized queries

## Quick Start

```bash
npm install
npm run build
npm run test
```

## Configuration

Create a `.env` file (see `.env.example`):

```env
SNOWFLAKE_ACCOUNT=your_account
SNOWFLAKE_USER=your_user
SNOWFLAKE_WAREHOUSE=COMPUTE_WH
SF_DATABASE=ANALYTICS
SF_SCHEMA=RAW
```

Or configure via `~/.snowflake/connections.toml` for Cortex CLI integration.

## Usage

### Running a pipeline

```bash
npm run pipeline:run -- daily-events
```

### Checking pipeline status

```bash
npm run pipeline:status
```

### Deploying

```bash
npm run deploy:staging
npm run deploy:production
```

## Development

See `CORTEX.md` for AI-assisted development configuration.

```bash
npm run dev     # Watch mode
npm run lint    # ESLint
npm run test    # Jest
```

## Architecture

```
src/
├── lib/
│   ├── connection.ts   — Snowflake connection wrapper
│   ├── pipeline.ts     — Core pipeline engine
│   ├── query-builder.ts — Fluent query builder
│   ├── metrics.ts      — Metrics collection
│   └── health.ts       — Health check system
├── pipelines/
│   ├── run.ts          — Pipeline runner CLI
│   └── status.ts       — Status checker CLI
└── index.ts            — Public exports
```

## Contributing

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

## License

MIT
