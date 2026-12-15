#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { SERVER_INFO } from '../src/mcp/catalog.mjs';
import { handleJsonRpcPayload } from '../src/mcp/server.mjs';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      `${SERVER_INFO.title} (${SERVER_INFO.name} v${SERVER_INFO.version})`,
      '',
      'Usage:',
      '  npx github:karawangdev/karawang-mcp        Run local stdio MCP server',
      '  karawang-mcp --stdio                     Run local stdio MCP server (explicit)',
      '  karawang-mcp --version                   Print server version',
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

const rl = createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

const pending = new Set();

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  const task = (async () => {
    let payload;
    try {
      payload = JSON.parse(trimmed);
    } catch {
      const errResp = {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON on stdin.' },
      };
      process.stdout.write(`${JSON.stringify(errResp)}\n`);
      return;
    }

    const response = await handleJsonRpcPayload(payload);
    if (response !== null) {
      process.stdout.write(`${JSON.stringify(response)}\n`);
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
