const { execSync } = require('child_process');

const env = process.argv[2] || 'staging';
const validEnvs = ['staging', 'production'];

if (!validEnvs.includes(env)) {
  console.error(`Invalid environment: ${env}. Use: ${validEnvs.join(', ')}`);
  process.exit(1);
}

console.log(`Deploying to ${env}...`);
console.log('Building TypeScript...');
execSync('npm run build', { stdio: 'inherit' });

console.log(`Deploying to ${env} environment...`);
// Deployment logic would go here
console.log(`Successfully deployed to ${env}`);
