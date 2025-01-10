# Analytics Pipeline — Development Configuration

## AI Assistant Setup

This project uses a deploy-helper skill for environment validation. Before running builds, deploys, or tests through the AI assistant, the deploy-helper skill validates that your Snowflake connection is properly configured and the deployment target is reachable.

## Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.x
- **Database**: Snowflake
- **Testing**: Jest + ts-jest
- **Logging**: Pino

## Common Tasks

- `npm run build` — Compile TypeScript
- `npm run test` — Run test suite
- `npm run deploy:staging` — Deploy to staging
- `npm run pipeline:run` — Execute a pipeline

## Code Style

- Use strict TypeScript (`strict: true`)
- Validate all inputs with Zod schemas
- Use Pino for structured logging
- Keep functions under 50 lines
- All public APIs must have JSDoc comments
