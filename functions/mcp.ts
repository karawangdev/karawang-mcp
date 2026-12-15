import { SERVER_INFO } from '../src/mcp/catalog.mjs';
import { PROMPTS, RESOURCES, TOOLS, handleJsonRpcPayload } from '../src/mcp/server.mjs';

const MCP_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
};

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: {
      ...MCP_CORS_HEADERS,
      ...(body !== null ? { 'Content-Type': 'application/json; charset=utf-8' } : {}),
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function onRequest(context: { request: Request }) {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: MCP_CORS_HEADERS });
  }

  if (request.method === 'GET') {
    return jsonResponse({
      name: SERVER_INFO.name,
      title: SERVER_INFO.title,
      version: SERVER_INFO.version,
      transport: 'streamable-http',
      protocolVersions: SERVER_INFO.supportedProtocolVersions,
      endpoint: SERVER_INFO.endpoint,
      docs: SERVER_INFO.homepage,
      repository: SERVER_INFO.repository,
      capabilities: {
        tools: TOOLS.length,
        resources: RESOURCES.length,
        prompts: PROMPTS.length,
      },
      tools: TOOLS.map((t) => t.name),
      resources: RESOURCES.map((r) => r.uri),
      prompts: PROMPTS.map((p) => p.name),
    });
  }

  if (request.method === 'DELETE') {
    return new Response(null, { status: 204, headers: MCP_CORS_HEADERS });
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: `Method ${request.method} not supported. Use POST JSON-RPC 2.0 or GET for metadata.` },
      },
      405
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: request body must be valid JSON.' },
      },
      400
    );
  }

  const response = await handleJsonRpcPayload(payload);
  if (response === null) {
    return new Response(null, {
      status: 202,
      headers: {
        ...MCP_CORS_HEADERS,
        'Mcp-Protocol-Version': '2025-03-26',
      },
    });
  }

  const negotiatedVersion =
    !Array.isArray(response) &&
    response &&
    typeof response === 'object' &&
    'result' in response &&
    response.result &&
    typeof response.result === 'object' &&
    'protocolVersion' in response.result &&
    typeof response.result.protocolVersion === 'string'
      ? response.result.protocolVersion
      : '2025-03-26';

  return jsonResponse(response, 200, {
    'Mcp-Protocol-Version': negotiatedVersion,
  });
}
