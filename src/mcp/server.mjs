import { SERVER_INFO, OPEN_DATASETS } from './catalog.mjs';
import { buildPrompt, executeTool, readResource } from './handlers.mjs';

export const TOOLS = [
  {
    name: 'get_community_overview',
    description:
      'Ambil ringkasan real-time komunitas KarawangDev: statistik member, event/meetup upcoming, proyek official lab, partner, rilis web, job board, dan devlogs dari karawangdev.com.',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: ['all', 'stats', 'pulse', 'events', 'official', 'partners', 'releases', 'jobs', 'devlogs'],
          default: 'all',
          description: 'Bagian data komunitas yang ingin diambil.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'search_showcase_projects',
    description:
      'Cari dan filter proyek open-source karya member atau Official Lab KarawangDev di karawangdev.com/showcase berdasarkan kata kunci, topik, atau kategori.',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Kata kunci pencarian (nama proyek, deskripsi, tech stack, atau username GitHub).',
        },
        topic: {
          type: 'string',
          enum: ['all', 'web', 'apps', 'cli', 'ai', 'iot', 'game', 'other'],
          default: 'all',
          description: 'Filter topik showcase.',
        },
        category: {
          type: 'string',
          enum: ['all', 'official', 'member'],
          default: 'all',
          description: 'Filter kategori Official Lab atau karya member.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 15,
          description: 'Jumlah maksimal proyek yang dikembalikan.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_builder_leaderboard',
    description:
      'Ambil daftar peringkat builder/member aktif KarawangDev lengkap dengan zona wilayah Karawang, role, dan afiliasi.',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        zone: {
          type: 'string',
          description: 'Filter berdasarkan nama zona/kecamatan (opsional).',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 30,
          default: 15,
          description: 'Jumlah maksimal builder.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_karawang_weather',
    description:
      'Ambil telemetri cuaca terkini Kabupaten Karawang (suhu, kondisi, kelembapan, tutupan awan, kecepatan angin, curah hujan).',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'list_open_datasets',
    description:
      'Tampilkan katalog 22 dataset terbuka Kabupaten Karawang (Open Karawang: kecamatan, desa/kode pos, kawasan industri, sekolah, RS, jembatan, wisata, GeoJSON).',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description:
            'Filter kategori opsional (Administrasi, Industri, Ekonomi, Pendidikan, Kesehatan, Kebencanaan, Pemerintahan, Infrastruktur, Pariwisata).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'query_open_dataset',
    description:
      'Query baris data asli dari REST API Open Karawang (open.karawangdev.com) dengan dukungan pencarian teks (?q=), filter kecamatan (?district=), dan batasan baris.',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: {
          type: 'string',
          enum: OPEN_DATASETS.map((d) => d.slug),
          description: 'Slug dataset Open Karawang (misal: districts, villages, estates, hospitals, schools-directory, tourism).',
        },
        q: {
          type: 'string',
          description: 'Kata kunci pencarian bebas.',
        },
        district: {
          type: 'string',
          description: 'Filter berdasarkan nama kecamatan di Karawang.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 20,
          description: 'Jumlah maksimal baris data (1–100).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'search_open_karawang',
    description:
      'Pencarian cepat lintas dataset Open Karawang (kecamatan, 309 desa & kode pos, kawasan industri, 475 sekolah, rumah sakit, destinasi wisata).',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: {
          type: 'string',
          description: 'Nama wilayah, desa, sekolah, rumah sakit, atau kawasan industri yang dicari.',
        },
        dataset: {
          type: 'string',
          description: 'Filter slug dataset opsional (districts, villages, estates, schools-directory, hospitals, tourism).',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 20,
          description: 'Jumlah maksimal hasil pencarian.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_karawang_theme',
    description:
      'Ambil token palet warna atau konfigurasi siap pakai Karawang Theme (Sanggabuana Dark, Pakisjaya Light, Industrial Dark) untuk CSS, Tailwind, Shiki, VS Code, Ghostty, Kitty, Alacritty, WezTerm, Neovim, Zed, Windows Terminal, dan Sonora.',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        variant: {
          type: 'string',
          enum: ['sanggabuana', 'pakisjaya', 'industrial', 'all'],
          default: 'sanggabuana',
          description: 'Varian tema Karawang.',
        },
        target: {
          type: 'string',
          enum: [
            'tokens',
            'css',
            'tailwind',
            'shiki',
            'ghostty',
            'kitty',
            'alacritty',
            'wezterm',
            'neovim',
            'zed',
            'vscode',
            'sonora',
            'windows-terminal',
          ],
          default: 'tokens',
          description: 'Format/port tujuan yang ingin diambil.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_karawang_font',
    description:
      'Ambil informasi bobot, URL CDN WOFF2/TTF/OTF, snippet HTML, dan CSS @font-face resmi KarawangSans dari font.karawangdev.com.',
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        weight: {
          type: 'string',
          description: 'Filter bobot font (opsional, misal: regular, medium, bold, extrabold, 400, 700).',
        },
        includeCss: {
          type: 'boolean',
          default: false,
          description: 'Sertakan isi file CSS karawang-sans.css secara penuh.',
        },
      },
      additionalProperties: false,
    },
  },
];

export const RESOURCES = [
  {
    uri: 'karawang://ecosystem',
    name: 'KarawangDev Ecosystem Map',
    description: 'Peta lengkap portal, repositori, dan API publik KarawangDev.',
    mimeType: 'application/json',
  },
  {
    uri: 'karawang://open/catalog',
    name: 'Open Karawang Dataset Catalog',
    description: 'Daftar 22 dataset terbuka Kabupaten Karawang beserta endpoint REST API.',
    mimeType: 'application/json',
  },
  {
    uri: 'karawang://theme/css',
    name: 'Karawang Theme CSS Variables',
    description: 'Stylesheet CSS custom properties (--kd-*) untuk Sanggabuana, Pakisjaya, dan Industrial.',
    mimeType: 'text/css',
  },
  {
    uri: 'karawang://font/css',
    name: 'KarawangSans Font Stylesheet',
    description: 'Aturan @font-face resmi 14 style KarawangSans dari font.karawangdev.com.',
    mimeType: 'text/css',
  },
  {
    uri: 'karawang://community/llms',
    name: 'KarawangDev LLMs Context',
    description: 'Ringkasan konteks resmi karawangdev.com/llms.txt untuk AI agents.',
    mimeType: 'text/plain',
  },
];

export const PROMPTS = [
  {
    name: 'setup_karawang_design_system',
    description: 'Terapkan font KarawangSans + sistem warna Karawang Theme ke aplikasi web.',
    arguments: [
      { name: 'framework', description: 'Framework target (Astro, Next.js, React, Tailwind, HTML).', required: false },
      { name: 'variant', description: 'Varian warna (sanggabuana, pakisjaya, industrial).', required: false },
    ],
  },
  {
    name: 'build_karawang_civic_app',
    description: 'Rancang fitur memakai data asli Open Karawang (kecamatan, desa, kode pos, RS, sekolah, kawasan industri).',
    arguments: [
      { name: 'topic', description: 'Topik fitur/aplikasi (misal: peta kecamatan, direktori sekolah, wisata).', required: false },
    ],
  },
  {
    name: 'karawangdev_community_brief',
    description: 'Susun ringkasan terkini komunitas, event meetup, showcase teratas, dan cuaca Karawang.',
    arguments: [],
  },
];

function jsonRpcError(id, code, message, data) {
  return {
    jsonrpc: '2.0',
    id: id ?? null,
    error: {
      code,
      message,
      ...(data !== undefined ? { data } : {}),
    },
  };
}

function jsonRpcResult(id, result) {
  return {
    jsonrpc: '2.0',
    id,
    result,
  };
}

function selectProtocolVersion(requested) {
  if (typeof requested === 'string' && SERVER_INFO.supportedProtocolVersions.includes(requested)) {
    return requested;
  }
  return SERVER_INFO.supportedProtocolVersions[1];
}

export async function handleJsonRpcMessage(msg, ctx = {}) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return jsonRpcError(msg && typeof msg === 'object' ? msg.id : null, -32600, 'Invalid JSON-RPC 2.0 request.');
  }

  const { id, method, params = {} } = msg;
  const isNotification = id === undefined || id === null && method.startsWith('notifications/');

  if (method.startsWith('notifications/')) {
    return null;
  }

  try {
    switch (method) {
      case 'initialize': {
        const protocolVersion = selectProtocolVersion(params?.protocolVersion);
        return jsonRpcResult(id, {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: {
            name: SERVER_INFO.name,
            version: SERVER_INFO.version,
          },
          instructions:
            'Gunakan tools KarawangDev untuk mengakses data asli Kabupaten Karawang (open.karawangdev.com), telemetri & showcase komunitas (karawangdev.com), palet warna Karawang Theme (Sanggabuana/Pakisjaya/Industrial), dan font KarawangSans tanpa mengarang data.',
        });
      }

      case 'ping':
        return jsonRpcResult(id, {});

      case 'tools/list':
        return jsonRpcResult(id, { tools: TOOLS });

      case 'tools/call': {
        const toolName = params?.name;
        const toolArgs = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
        if (typeof toolName !== 'string' || !TOOLS.some((t) => t.name === toolName)) {
          return isNotification ? null : jsonRpcError(id, -32602, `Tool tidak dikenal: ${String(toolName)}`);
        }
        try {
          const result = await executeTool(toolName, toolArgs, ctx);
          return isNotification ? null : jsonRpcResult(id, result);
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          return isNotification
            ? null
            : jsonRpcResult(id, {
                isError: true,
                content: [{ type: 'text', text: `Error: ${message}` }],
              });
        }
      }

      case 'resources/list':
        return jsonRpcResult(id, { resources: RESOURCES });

      case 'resources/read': {
        const uri = params?.uri;
        if (typeof uri !== 'string') {
          return jsonRpcError(id, -32602, 'Parameter "uri" wajib berupa string.');
        }
        try {
          const item = await readResource(uri, ctx);
          return jsonRpcResult(id, { contents: [item] });
        } catch (err) {
          return jsonRpcError(id, -32602, err instanceof Error ? err.message : String(err));
        }
      }

      case 'prompts/list':
        return jsonRpcResult(id, { prompts: PROMPTS });

      case 'prompts/get': {
        const promptName = params?.name;
        const promptArgs = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
        if (typeof promptName !== 'string') {
          return jsonRpcError(id, -32602, 'Parameter "name" prompt wajib berupa string.');
        }
        try {
          return jsonRpcResult(id, buildPrompt(promptName, promptArgs));
        } catch (err) {
          return jsonRpcError(id, -32602, err instanceof Error ? err.message : String(err));
        }
      }

      default:
        return isNotification ? null : jsonRpcError(id, -32601, `Method tidak ditemukan: ${method}`);
    }
  } catch (err) {
    return isNotification
      ? null
      : jsonRpcError(id, -32603, err instanceof Error ? err.message : 'Internal server error');
  }
}

export async function handleJsonRpcPayload(payload, ctx = {}) {
  if (Array.isArray(payload)) {
    if (payload.length === 0) {
      return jsonRpcError(null, -32600, 'Empty JSON-RPC batch.');
    }
    const responses = await Promise.all(payload.map((item) => handleJsonRpcMessage(item, ctx)));
    const filtered = responses.filter((res) => res !== null);
    return filtered.length > 0 ? filtered : null;
  }
  return handleJsonRpcMessage(payload, ctx);
}
