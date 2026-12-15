const RATE_WINDOW_MS = 60_000;
const RATE_BUCKETS = new Map();

export async function hashApiKey(rawKey) {
  const bytes = new TextEncoder().encode(rawKey);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function extractApiKey(request) {
  const xApiKey = (request.headers.get('X-API-Key') || '').trim();
  if (xApiKey) return xApiKey;

  const authHeader = (request.headers.get('Authorization') || '').trim();
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

export function hasMcpScope(scopesRaw) {
  try {
    const parsed = JSON.parse(scopesRaw || '[]');
    return Array.isArray(parsed) && (parsed.includes('all') || parsed.includes('mcp:use'));
  } catch {
    return false;
  }
}

export function isExpiredTimestamp(expiresAt) {
  if (!expiresAt) return false;
  const iso = expiresAt.includes('T') ? expiresAt : `${expiresAt.replace(' ', 'T')}Z`;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) && ms <= Date.now();
}

export function checkRateLimit(bucketKey, limit = 120) {
  const now = Date.now();
  let bucket = RATE_BUCKETS.get(bucketKey);
  if (!bucket || now - bucket.start >= RATE_WINDOW_MS) {
    bucket = { start: now, count: 0 };
    RATE_BUCKETS.set(bucketKey, bucket);
  }
  bucket.count += 1;
  if (RATE_BUCKETS.size > 10_000) RATE_BUCKETS.clear();

  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.start + RATE_WINDOW_MS - now) / 1000)),
  };
}

export async function authenticateMcpRequest(request, env, waitUntil) {
  const apiKey = extractApiKey(request);
  if (!apiKey) {
    return {
      ok: false,
      status: 401,
      code: -32001,
      error:
        'Missing API key. Buat API key di https://karawangdev.com/profile (scope mcp:use atau all) lalu kirim via header Authorization: Bearer <key> atau X-API-Key.',
    };
  }

  if (!env?.DB) {
    return {
      ok: false,
      status: 500,
      code: -32603,
      error: 'Database binding DB is not configured for API key verification.',
    };
  }

  const keyHash = await hashApiKey(apiKey);
  const record = await env.DB.prepare(
    'SELECT id, member_id, github_username, scopes, expires_at FROM api_keys WHERE key_hash = ? AND is_active = 1 AND revoked_at IS NULL LIMIT 1'
  )
    .bind(keyHash)
    .first();

  if (!record) {
    return {
      ok: false,
      status: 401,
      code: -32001,
      error: 'Invalid or revoked API key. Buat atau cek API key kamu di https://karawangdev.com/profile.',
    };
  }

  if (isExpiredTimestamp(record.expires_at)) {
    return {
      ok: false,
      status: 401,
      code: -32001,
      error: 'API key sudah kedaluwarsa. Buat key baru di https://karawangdev.com/profile.',
    };
  }

  if (!hasMcpScope(record.scopes)) {
    return {
      ok: false,
      status: 403,
      code: -32003,
      error: "API key ini tidak memiliki scope 'mcp:use' atau 'all'. Buat key dengan scope 'mcp:use' di https://karawangdev.com/profile.",
    };
  }

  const rateLimit = Number.parseInt(env.RATE_LIMIT_PER_MINUTE || '120', 10);
  if (Number.isFinite(rateLimit) && rateLimit > 0) {
    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const gate = checkRateLimit(`key:${record.id}:${clientIp}`, rateLimit);
    if (!gate.allowed) {
      return {
        ok: false,
        status: 429,
        code: -32005,
        retryAfter: gate.retryAfter,
        error: 'Rate limit tercapai (maksimal 120 request/menit). Coba lagi sebentar.',
      };
    }
  }

  const touchPromise = env.DB.prepare("UPDATE api_keys SET last_used_at = datetime('now') WHERE id = ?")
    .bind(record.id)
    .run()
    .catch(() => {});
  if (typeof waitUntil === 'function') {
    waitUntil(touchPromise);
  }

  return {
    ok: true,
    apiKey,
    member: {
      id: record.member_id,
      username: record.github_username,
    },
  };
}
