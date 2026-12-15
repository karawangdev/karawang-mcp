import { authenticateMcpRequest } from '../src/mcp/auth.mjs';
import { SERVER_INFO } from '../src/mcp/catalog.mjs';
import { PROMPTS, RESOURCES, TOOLS, handleJsonRpcPayload } from '../src/mcp/server.mjs';

const MCP_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization, X-API-Key',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version, WWW-Authenticate',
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

function extractRequestId(payload: unknown): unknown {
  if (Array.isArray(payload)) {
    const first = payload.find((item) => item && typeof item === 'object' && 'id' in item);
    return first && typeof first === 'object' ? (first as { id?: unknown }).id ?? null : null;
  }
  if (payload && typeof payload === 'object' && 'id' in payload) {
    return (payload as { id?: unknown }).id ?? null;
  }
  return null;
}

export async function onRequest(context: {
  request: Request;
  env?: Record<string, unknown>;
  waitUntil?: (promise: Promise<unknown>) => void;
}) {
  const { request, env = {} } = context;
  const waitUntil = typeof context.waitUntil === 'function' ? context.waitUntil.bind(context) : undefined;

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
      authRequired: true,
      auth: {
        headers: ['Authorization: Bearer <api_key>', 'X-API-Key: <api_key>'],
        requiredScopes: ['mcp:use', 'all'],
        createKeyUrl: 'https://karawangdev.com/profile',
      },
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

  const auth = await authenticateMcpRequest(request, env, waitUntil);
  if (!auth.ok) {
    const extra: Record<string, string> = {};
    if (auth.status === 401) {
      extra['WWW-Authenticate'] = 'Bearer realm="karawangdev-mcp", error="invalid_token"';
    }
    if (auth.status === 429 && auth.retryAfter) {
      extra['Retry-After'] = String(auth.retryAfter);
    }
    return jsonResponse(
      {
        jsonrpc: '2.0',
        id: extractRequestId(payload),
        error: {
          code: auth.code ?? -32001,
          message: auth.error,
        },
      },
      auth.status || 401,
      extra
    );
  }

  const response = await handleJsonRpcPayload(payload, {
    apiKey: auth.apiKey,
    member: auth.member,
  });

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
