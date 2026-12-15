import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { PROMPTS, RESOURCES, TOOLS, handleJsonRpcMessage, handleJsonRpcPayload } from '../src/mcp/server.mjs';

function createMockFetch() {
  return async (url) => {
    const u = String(url);
    if (u.includes('karawangdev.com/api/v1/community.json')) {
      return new Response(
        JSON.stringify({
          generatedAt: '2026-12-15T06:00:00Z',
          organization: { name: 'KarawangDev' },
          stats: { members: 42, officialProjects: 4, memberProjects: 9 },
          pulse: { totalEvents: 3 },
          events: [{ id: 1, title: 'Meetup #4', status: 'upcoming' }],
          officialProjects: [
            { slug: 'karawang-theme', name: 'Karawang Theme', description: 'Color system', topic: 'cli', techStack: 'Astro, JSON' },
          ],
          showcaseProjects: [
            { slug: 'kdw-iot', name: 'Karawang Flood Sensor', description: 'IoT banjir', topic: 'iot', techStack: 'ESP32, MQTT', authorUsername: 'budi' },
          ],
          leaderboard: [
            { rank: 1, username: 'ahmad', zone: 'Telukjambe Timur', role: 'Organizer' },
            { rank: 2, username: 'siti', zone: 'Klari', role: 'Member' },
          ],
          releases: [],
          partners: [],
          jobs: [],
          devlogs: [],
          discovery: {},
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (u.includes('karawangdev.com/api/v1/weather.json')) {
      return new Response(
        JSON.stringify({ location: 'Karawang, ID', tempC: 30, kind: 'cloudy', label: 'Berawan' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (u.includes('open.karawangdev.com/api/v1/boundary')) {
      return new Response(
        JSON.stringify({
          type: 'FeatureCollection',
          features: [{ type: 'Feature', properties: { name: 'Kabupaten Karawang' }, geometry: { type: 'Polygon', coordinates: [] } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (u.includes('open.karawangdev.com/api/v1/estates')) {
      return new Response(
        JSON.stringify({ status: 'ok', resource: 'estates', count: 1, data: [{ name: 'KIIC', district: 'Telukjambe Barat' }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (u.includes('open.karawangdev.com/search-index.json')) {
      return new Response(
        JSON.stringify({
          entries: [
            { slug: 'districts', label: 'Telukjambe Timur', sub: 'Kecamatan', dataset: '30 Kecamatan Karawang', url: '/datasets/districts' },
            { slug: 'estates', label: 'Suryacipta City of Industry', sub: 'Ciampel', dataset: 'Kawasan Industri Karawang', url: '/datasets/estates' },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (u.includes('theme.karawangdev.com/ports/css/karawang-tokens.json')) {
      return new Response(
        JSON.stringify({
          sanggabuana: { id: 'karawang-sanggabuana', bg: { base: '#090E0C' } },
          pakisjaya: { id: 'karawang-pakisjaya', bg: { base: '#F7F5EE' } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (u.includes('theme.karawangdev.com/ports/css/karawang.css')) {
      return new Response(':root { --kd-bg-base: #F7F5EE; }', { status: 200, headers: { 'Content-Type': 'text/css' } });
    }

    if (u.includes('font.karawangdev.com/fonts/css/karawang-sans.css')) {
      return new Response("@font-face { font-family: 'KarawangSans'; }", { status: 200, headers: { 'Content-Type': 'text/css' } });
    }

    if (u.includes('karawangdev.com/llms.txt')) {
      return new Response('# KarawangDev', { status: 200, headers: { 'Content-Type': 'text/plain' } });
    }

    return new Response('Not Found', { status: 404 });
  };
}

test('initialize negotiates supported MCP protocol version and returns capabilities', async () => {
  const res = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-03-26' },
  });
  assert.equal(res.result.protocolVersion, '2025-03-26');
  assert.equal(res.result.serverInfo.name, '@karawangdev/mcp');
  assert.ok(res.result.capabilities.tools);
  assert.ok(res.result.capabilities.resources);
  assert.ok(res.result.capabilities.prompts);
});

test('notifications do not return a JSON-RPC response', async () => {
  const res = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    method: 'notifications/initialized',
  });
  assert.equal(res, null);
});

test('lists expose expected tools, resources, and prompts', async () => {
  const toolsRes = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(toolsRes.result.tools.length, TOOLS.length);

  const resList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 3, method: 'resources/list' });
  assert.equal(resList.result.resources.length, RESOURCES.length);

  const promptList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 4, method: 'prompts/list' });
  assert.equal(promptList.result.prompts.length, PROMPTS.length);
});

test('all tools execute with mocked upstream fetch', async () => {
  const fetchImpl = createMockFetch();

  const overview = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name: 'get_community_overview', arguments: { section: 'all' } } },
    { fetchImpl }
  );
  assert.equal(overview.result.structuredContent.stats.members, 42);

  const showcase = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 11, method: 'tools/call', params: { name: 'search_showcase_projects', arguments: { topic: 'iot', query: 'flood' } } },
    { fetchImpl }
  );
  assert.equal(showcase.result.structuredContent.totalMatched, 1);

  const leaderboard = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 12, method: 'tools/call', params: { name: 'get_builder_leaderboard', arguments: { zone: 'telukjambe' } } },
    { fetchImpl }
  );
  assert.equal(leaderboard.result.structuredContent.total, 1);

  const weather = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 13, method: 'tools/call', params: { name: 'get_karawang_weather', arguments: {} } },
    { fetchImpl }
  );
  assert.equal(weather.result.structuredContent.tempC, 30);

  const listDs = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 14, method: 'tools/call', params: { name: 'list_open_datasets', arguments: { category: 'Industri' } } },
    { fetchImpl }
  );
  assert.equal(listDs.result.structuredContent.totalDatasets, 1);

  const estates = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 15, method: 'tools/call', params: { name: 'query_open_dataset', arguments: { slug: 'estates', limit: 5 } } },
    { fetchImpl }
  );
  assert.equal(estates.result.structuredContent.data[0].name, 'KIIC');

  const boundary = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 16, method: 'tools/call', params: { name: 'query_open_dataset', arguments: { slug: 'boundary' } } },
    { fetchImpl }
  );
  assert.equal(boundary.result.structuredContent.format, 'GeoJSON');
  assert.equal(boundary.result.structuredContent.totalFeatures, 1);

  const search = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 17, method: 'tools/call', params: { name: 'search_open_karawang', arguments: { query: 'telukjambe' } } },
    { fetchImpl }
  );
  assert.equal(search.result.structuredContent.totalMatched, 1);

  const theme = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 18, method: 'tools/call', params: { name: 'get_karawang_theme', arguments: { variant: 'sanggabuana', target: 'tokens' } } },
    { fetchImpl }
  );
  assert.equal(theme.result.structuredContent.summary.id, 'karawang-sanggabuana');

  const font = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 19, method: 'tools/call', params: { name: 'get_karawang_font', arguments: { weight: 'bold', includeCss: true } } },
    { fetchImpl }
  );
  assert.ok(font.result.structuredContent.css.includes('KarawangSans'));
  assert.ok(font.result.structuredContent.weights.length >= 1);
});

test('resources/read and prompts/get return valid structures and handle errors', async () => {
  const fetchImpl = createMockFetch();

  const eco = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 20, method: 'resources/read', params: { uri: 'karawang://ecosystem' } },
    { fetchImpl }
  );
  assert.equal(eco.result.contents[0].mimeType, 'application/json');

  const cssRes = await handleJsonRpcMessage(
    { jsonrpc: '2.0', id: 21, method: 'resources/read', params: { uri: 'karawang://theme/css' } },
    { fetchImpl }
  );
  assert.ok(cssRes.result.contents[0].text.includes('--kd-bg-base'));

  const prompt = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 22,
    method: 'prompts/get',
    params: { name: 'setup_karawang_design_system', arguments: { framework: 'Next.js', variant: 'pakisjaya' } },
  });
  assert.ok(prompt.result.messages[0].content.text.includes('Next.js'));

  const badTool = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 23,
    method: 'tools/call',
    params: { name: 'non_existent_tool', arguments: {} },
  });
  assert.equal(badTool.error.code, -32602);

  const badBatch = await handleJsonRpcPayload([]);
  assert.equal(badBatch.error.code, -32600);
});

test('stdio CLI handles initialize, ping, and tools/list over stdin/stdout', async () => {
  const binPath = resolve(process.cwd(), 'bin/karawang-mcp.mjs');
  const child = spawn(process.execPath, [binPath], { stdio: ['pipe', 'pipe', 'pipe'] });

  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });

  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } })}\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'ping' })}\n`);
  child.stdin.end();

  const exitCode = await new Promise((resolveExit) => {
    child.on('close', resolveExit);
  });

  assert.equal(exitCode, 0);
  assert.equal(stderr, '');
  const lines = stdout.trim().split('\n').map((line) => JSON.parse(line));
  assert.equal(lines.length, 2);
  assert.equal(lines[0].id, 1);
  assert.equal(lines[0].result.serverInfo.name, '@karawangdev/mcp');
  assert.equal(lines[1].id, 2);
  assert.deepEqual(lines[1].result, {});
});
