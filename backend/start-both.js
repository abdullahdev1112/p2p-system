// Node.js script to start both Waku servers for P2P testing
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting Waku P2P Messaging Servers...\n');

// Start server 1 (port 4000)
console.log('Starting Server 1 on port 4000...');
const server1 = spawn('node', ['server.js'], {
  cwd: __dirname,
  env: { ...process.env, PORT: '4000' },
  stdio: 'inherit',
  shell: true
});

// Wait a bit, then start server 2 (port 4001)
setTimeout(() => {
  console.log('\nStarting Server 2 on port 4001...');
  const server2 = spawn('node', ['server2.js'], {
    cwd: __dirname,
    env: { ...process.env, PORT: '4001' },
    stdio: 'inherit',
    shell: true
  });

  console.log('\n✅ Both servers are running!');
  console.log('\n📝 Next steps:');
  console.log('   1. Wait 20-30 seconds for Waku nodes to connect');
  console.log('   2. Open Browser 1: http://localhost:4000');
  console.log('   3. Open Browser 2: http://localhost:4001');
  console.log('   4. Send messages from both browsers to test P2P!\n');
}, 2000);

// Handle cleanup
process.on('SIGINT', () => {
  console.log('\n\nShutting down servers...');
  server1.kill();
  if (server2) server2.kill();
  process.exit();
});

