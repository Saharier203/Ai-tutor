import { spawn } from 'child_process';
import * as path from 'path';
import { describe, expect, it } from 'vitest';

const backendRoot = process.cwd().endsWith('backend')
  ? process.cwd()
  : path.join(process.cwd(), 'backend');
const fixturePath = path.join(backendRoot, 'tests', 'fixtures', 'shutdown-child.ts');

interface ChildResult {
  code: number | null;
  stdout: string;
  stderr: string;
}

function runChild(command: string, timeoutMs = 20000): Promise<ChildResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', fixturePath], {
      cwd: backendRoot,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env },
    });

    let stdout = '';
    let stderr = '';
    let commandSent = false;
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        reject(new Error(`child timed out — stdout: ${stdout} | stderr: ${stderr}`));
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
      if (!commandSent && stdout.includes('READY')) {
        commandSent = true;
        child.stdin.write(`${command}\n`);
      }
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
    child.on('close', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ code, stdout, stderr });
      }
    });
  });
}

describe('graceful shutdown in a child process', () => {
  it('starts a real HTTP server, shuts down on SIGINT, and exits 0', async () => {
    const result = await runChild('SIGINT');

    expect(result.code).toBe(0);
    expect(result.stdout).toContain('READY');
    expect(result.stdout).toContain('SIGINT received — shutting down');
    expect(result.stdout).toContain('CLEANUP_DONE');
    expect(result.stderr).toBe('');
  }, 25000);

  it('shuts down on SIGTERM and exits 0', async () => {
    const result = await runChild('SIGTERM');

    expect(result.code).toBe(0);
    expect(result.stdout).toContain('SIGTERM received — shutting down');
    expect(result.stdout).toContain('CLEANUP_DONE');
  }, 25000);

  it('performs cleanup exactly once when signals are repeated', async () => {
    const result = await runChild('SIGINT_TWICE');

    expect(result.code).toBe(0);
    expect(result.stdout).toContain('SIGINT received — shutting down');
    expect(result.stdout.match(/CLEANUP_DONE/g)).toHaveLength(1);
    expect(result.stdout).toContain('duplicate ignored');
  }, 25000);

  it('exits 1 and reports the failure when cleanup rejects', async () => {
    const result = await runChild('SIGINT_FAIL_CLEANUP');

    expect(result.code).toBe(1);
    expect(result.stdout).toContain('SIGINT received — shutting down');
    expect(result.stdout).not.toContain('CLEANUP_DONE');
    expect(result.stderr).toContain('CLEANUP_FAILED');
    expect(result.stderr).toContain(
      'Error during shutdown cleanup: Error: simulated disconnect failure'
    );
  }, 25000);
});
