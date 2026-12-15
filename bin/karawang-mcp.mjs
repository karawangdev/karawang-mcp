#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { SERVER_INFO } from '../src/mcp/catalog.mjs';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      `${SERVER_INFO.title} (${SERVER_INFO.name} v${SERVER_INFO.version})`,
      '',
      'Usage:',
      '  KARAWANGDEV_API_KEY=karawangdev_... npx -y github:karawangdev/karawang-mcp',
      '  karawang-mcp --api-key=karawangdev_...   Pass API key via CLI flag',
      '  karawang-mcp --version                   Print server version',
      '',
      'Authentication:',
      '  API key wajib diisi (scope "mcp:use" atau "all" di https://karawangdev.com/profile).',
      '',
      'Remote Streamable HTTP MCP:',
      `  ${SERVER_INFO.endpoint}`,
      '',
    ].join('\n')
  );
  process.exit(0);
}

if (args.includes('--version') || args.includes('-v')) {
  process.stdout.write(`${SERVER_INFO.version}\n`);
  process.exit(0);
}

function resolveApiKey() {
  const flag = args.find((a) => a.startsWith('--api-key='));
  if (flag) return flag.slice('--api-key='.length).trim();
  const idx = args.indexOf('--api-key');
  if (idx !== -1 && args[idx + 1]) return args[idx + 1].trim();
  return (process.env.KARAWANGDEV_API_KEY || '').trim();
}

const apiKey = resolveApiKey();
const remoteEndpoint = (process.env.KARAWANGDEV_MCP_URL || SERVER_INFO.endpoint).trim();

if (!apiKey) {
  process.stderr.write(
    '[karawang-mcp] Missing KARAWANGDEV_API_KEY. Buat API key (scope "mcp:use" atau "all") di https://karawangdev.com/profile\n'
  );
}

const rl = createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

const pending = new Set();

function isNotificationPayload(payload) {
  return (
    !Array.isArray(payload) &&
    payload &&
    typeof payload === 'object' &&
    (payload.id === undefined || (typeof payload.method === 'string' && payload.method.startsWith('notifications/')))
  );
}

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  const task = (async () => {
    let payload;
    try {
      payload = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error: invalid JSON on stdin.' },
        })}\n`
      );
      return;
    }

    if (!apiKey) {
      if (isNotificationPayload(payload)) return;
      const reqId =
        !Array.isArray(payload) && payload && typeof payload === 'object' && 'id' in payload ? payload.id ?? null : null;
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: '2.0',
          id: reqId,
          error: {
            code: -32001,
            message:
              'Missing KARAWANGDEV_API_KEY. Buat API key dengan scope "mcp:use" atau "all" di https://karawangdev.com/profile.',
          },
        })}\n`
      );
      return;
    }

    const res = await fetch(remoteEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    if (res.status === 202 || res.status === 204) {
      return;
    }

    const text = await res.text();
    if (text.trim()) {
      process.stdout.write(`${text.trim()}\n`);
    }
  })()
    .catch((err) => {
      process.stderr.write(`[karawang-mcp] Error: ${err instanceof Error ? err.message : String(err)}\n`);
    })
    .finally(() => {
      pending.delete(task);
    });

  pending.add(task);
});

rl.on('close', async () => {
  if (pending.size > 0) {
    await Promise.allSettled(Array.from(pending));
  }
  process.exit(0);
});
