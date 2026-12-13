import type { Server } from 'http';

export interface ShutdownOptions {
  cleanup: () => Promise<void>;
  timeoutMs: number;
  log?: (message: string) => void;
  logError?: (...args: unknown[]) => void;
  exit?: (code: number) => void;
}

export interface ShutdownHandle {
  dispose: () => void;
}

function describeError(err: unknown): string {
  if (err instanceof Error) {
    return `${err.name}: ${err.message}`;
  }
  try {
    return String(err);
  } catch {
    return 'Unknown error';
  }
}

export function registerGracefulShutdown(
  server: Server,
  options: ShutdownOptions
): ShutdownHandle {
  const {
    cleanup,
    timeoutMs,
    log = (message: string) => console.log(message),
    logError = (...args: unknown[]) => console.error(...args),
    exit = (code: number) => process.exit(code),
  } = options;

  let shuttingDown = false;

  const shutdown = (signal: string): void => {
    if (shuttingDown) {
      log(`${signal} received — shutdown already in progress, duplicate ignored`);
      return;
    }
    shuttingDown = true;
    log(`${signal} received — shutting down`);

    const forceExit = setTimeout(() => {
      logError('Forced shutdown after timeout');
      exit(1);
    }, timeoutMs);
    forceExit.unref();

    server.close(async (closeErr) => {
      let failed = false;
      if (closeErr) {
        failed = true;
        logError(`Error while closing server: ${describeError(closeErr)}`);
      }
      try {
        await cleanup();
      } catch (cleanupErr) {
        failed = true;
        logError(`Error during shutdown cleanup: ${describeError(cleanupErr)}`);
      }
      clearTimeout(forceExit);
      exit(failed ? 1 : 0);
    });
  };

  const onSigint = (): void => shutdown('SIGINT');
  const onSigterm = (): void => shutdown('SIGTERM');
  process.on('SIGINT', onSigint);
  process.on('SIGTERM', onSigterm);

  return {
    dispose: () => {
      process.removeListener('SIGINT', onSigint);
      process.removeListener('SIGTERM', onSigterm);
    },
  };
}
