import http from 'http';
import { registerGracefulShutdown } from '../../src/shutdown';

const server = http.createServer((_req, res) => {
  res.end('ok');
});

server.listen(0, '127.0.0.1', () => {
  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : 0;
  console.log(`READY ${port}`);
});

let failCleanup = false;

registerGracefulShutdown(server, {
  cleanup: async () => {
    if (failCleanup) {
      console.error('CLEANUP_FAILED');
      throw new Error('simulated disconnect failure');
    }
    console.log('CLEANUP_DONE');
  },
  timeoutMs: 5000,
});

process.stdin.on('data', (chunk: Buffer) => {
  const command = chunk.toString().trim();
  if (command === 'SIGINT') {
    process.emit('SIGINT');
  } else if (command === 'SIGTERM') {
    process.emit('SIGTERM');
  } else if (command === 'SIGINT_TWICE') {
    process.emit('SIGINT');
    process.emit('SIGINT');
  } else if (command === 'SIGINT_FAIL_CLEANUP') {
    failCleanup = true;
    process.emit('SIGINT');
  }
});
