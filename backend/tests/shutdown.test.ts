import type { Server } from 'http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerGracefulShutdown, ShutdownHandle } from '../src/shutdown';

type CloseBehavior = 'success' | 'error' | 'hang';

function createFakeServer(behavior: CloseBehavior = 'success'): {
  server: Server;
  stats: { closeCalls: number };
} {
  const stats = { closeCalls: 0 };
  const server = {
    close(cb: (err?: Error) => void) {
      stats.closeCalls += 1;
      if (behavior === 'success') {
        setImmediate(() => cb());
      } else if (behavior === 'error') {
        setImmediate(() => cb(new Error('close failed')));
      }
    },
  } as unknown as Server;
  return { server, stats };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const handles: ShutdownHandle[] = [];

function register(
  server: Server,
  cleanup: () => Promise<void>,
  timeoutMs: number,
  log = vi.fn(),
  logError = vi.fn(),
  exit = vi.fn()
): { handle: ShutdownHandle; log: ReturnType<typeof vi.fn>; logError: ReturnType<typeof vi.fn>; exit: ReturnType<typeof vi.fn> } {
  const handle = registerGracefulShutdown(server, { cleanup, timeoutMs, log, logError, exit });
  handles.push(handle);
  return { handle, log, logError, exit };
}

afterEach(() => {
  while (handles.length > 0) {
    handles.pop()?.dispose();
  }
  vi.restoreAllMocks();
});

describe('registerGracefulShutdown', () => {
  it('closes the server, runs cleanup, and exits 0 on SIGINT', async () => {
    const { server, stats } = createFakeServer();
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const { log, exit } = register(server, cleanup, 5000);

    process.emit('SIGINT');
    await sleep(20);

    expect(stats.closeCalls).toBe(1);
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('SIGINT received — shutting down');
    expect(exit).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(0);
  });

  it('handles SIGTERM the same way', async () => {
    const { server } = createFakeServer();
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const { log, exit } = register(server, cleanup, 5000);

    process.emit('SIGTERM');
    await sleep(20);

    expect(log).toHaveBeenCalledWith('SIGTERM received — shutting down');
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(0);
  });

  it('ignores repeated shutdown signals without duplicate cleanup', async () => {
    const { server, stats } = createFakeServer();
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const { log, exit } = register(server, cleanup, 5000);

    process.emit('SIGINT');
    process.emit('SIGINT');
    process.emit('SIGTERM');
    await sleep(20);
    process.emit('SIGINT');
    await sleep(20);

    expect(stats.closeCalls).toBe(1);
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(0);
    expect(
      log.mock.calls.filter((call) => String(call[0]).includes('duplicate ignored')).length
    ).toBeGreaterThanOrEqual(2);
  });

  it('still runs cleanup and exits 1 when server close reports an error', async () => {
    const { server } = createFakeServer('error');
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const { logError, exit } = register(server, cleanup, 5000);

    process.emit('SIGINT');
    await sleep(20);

    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledWith(
      expect.stringContaining('Error while closing server: Error: close failed')
    );
    expect(exit).toHaveBeenCalledWith(1);
  });

  it('exits 1 (never 0) when cleanup rejects, with a safe log line', async () => {
    const { server } = createFakeServer();
    const cleanup = vi.fn().mockRejectedValue(new Error('db disconnect failed'));
    const { logError, exit } = register(server, cleanup, 5000);

    process.emit('SIGINT');
    await sleep(20);

    expect(logError).toHaveBeenCalledWith(
      expect.stringContaining('Error during shutdown cleanup: Error: db disconnect failed')
    );
    expect(exit).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(1);
  });

  it('force-exits with code 1 when the server never closes', async () => {
    const { server } = createFakeServer('hang');
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const { logError, exit } = register(server, cleanup, 50);

    process.emit('SIGINT');
    await sleep(150);

    expect(cleanup).not.toHaveBeenCalled();
    expect(logError).toHaveBeenCalledWith('Forced shutdown after timeout');
    expect(exit).toHaveBeenCalledWith(1);
  });

  it('stops reacting to signals after dispose()', async () => {
    const { server } = createFakeServer();
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const { handle, log, exit } = register(server, cleanup, 5000);

    handle.dispose();
    process.emit('SIGINT');
    await sleep(20);

    expect(log).not.toHaveBeenCalled();
    expect(cleanup).not.toHaveBeenCalled();
    expect(exit).not.toHaveBeenCalled();
  });
});
