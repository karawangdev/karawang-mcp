import { ECOSYSTEM_MAP, SERVER_INFO } from '../mcp/catalog.mjs';
import { PROMPTS, RESOURCES, TOOLS } from '../mcp/server.mjs';

export const SITE_ORIGIN = SERVER_INFO.homepage;
export const REPO_URL = SERVER_INFO.repository;
export const MCP_ENDPOINT = SERVER_INFO.endpoint;
export const ECOSYSTEM = ECOSYSTEM_MAP;

export { PROMPTS, RESOURCES, SERVER_INFO, TOOLS };

export const CLIENT_CONFIGS = [
  {
    id: 'remote-http',
    label: 'Remote HTTP (Cursor / Antigravity / Windsurf)',
    desc: 'Buat API key (scope mcp:use atau all) di karawangdev.com/profile lalu tempel di konfigurasi MCP client.',
    code: JSON.stringify(
      {
        mcpServers: {
          karawangdev: {
            url: 'https://mcp.karawangdev.com/mcp',
            headers: {
              Authorization: 'Bearer karawangdev_GANTI_DENGAN_API_KEY_KAMU',
            },
          },
        },
      },
      null,
      2
    ),
  },
  {
    id: 'vscode',
    label: 'VS Code (.vscode/mcp.json)',
    desc: 'Konfigurasi VS Code Copilot Agent mode dengan input rahasia agar API key tidak masuk Git.',
    code: JSON.stringify(
      {
        inputs: [
          {
            type: 'promptString',
            id: 'karawangdev-api-key',
            description: 'KarawangDev API Key (scope mcp:use atau all)',
            password: true,
          },
        ],
        servers: {
          karawangdev: {
            type: 'http',
            url: 'https://mcp.karawangdev.com/mcp',
            headers: {
              Authorization: 'Bearer ${input:karawangdev-api-key}',
            },
          },
        },
      },
      null,
      2
    ),
  },
  {
    id: 'claude-cli',
    label: 'Claude Code CLI',
    desc: 'Tambahkan langsung dari terminal dengan header Authorization Bearer.',
    code: 'claude mcp add --transport http karawangdev https://mcp.karawangdev.com/mcp \\\n  --header "Authorization: Bearer karawangdev_GANTI_DENGAN_API_KEY_KAMU"',
  },
  {
    id: 'stdio-local',
    label: 'Local Stdio (npx GitHub)',
    desc: 'Mode stdio memakai Node.js >= 20 dengan env KARAWANGDEV_API_KEY.',
    code: JSON.stringify(
      {
        mcpServers: {
          karawangdev: {
            command: 'npx',
            args: ['-y', 'github:karawangdev/karawang-mcp'],
            env: {
              KARAWANGDEV_API_KEY: 'karawangdev_GANTI_DENGAN_API_KEY_KAMU',
            },
          },
        },
      },
      null,
      2
    ),
  },
];

export const TOOL_CATEGORIES = [
  {
    id: 'community',
    label: 'Komunitas & Telemetri',
    tools: ['get_community_overview', 'search_showcase_projects', 'get_builder_leaderboard', 'get_karawang_weather'],
  },
  {
    id: 'open-data',
    label: 'Open Karawang Civic Data',
    tools: ['list_open_datasets', 'query_open_dataset', 'search_open_karawang'],
  },
  {
    id: 'design-system',
    label: 'Design System (Theme & Font)',
    tools: ['get_karawang_theme', 'get_karawang_font'],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Apa fungsi KarawangDev MCP Server?',
    a: 'KarawangDev MCP menyambungkan AI coding assistant (Cursor, Claude, VS Code Copilot, Windsurf, Antigravity) langsung ke data resmi Kabupaten Karawang (open.karawangdev.com), informasi komunitas & showcase (karawangdev.com), palet warna Karawang Theme, dan CSS/CDN font KarawangSans secara real-time.',
  },
  {
    q: 'Apakah KarawangDev MCP membutuhkan API key?',
    a: 'Ya. Sama seperti Open Karawang API dan Kara AI, setiap request POST ke /mcp wajib menyertakan API key KarawangDev (karawangdev_...) dengan scope "mcp:use" atau "all" melalui header Authorization: Bearer <key> atau X-API-Key. API key bisa dibuat gratis oleh member di https://karawangdev.com/profile.',
  },
  {
    q: 'Apakah harus install package secara lokal untuk memakainya?',
    a: 'Tidak wajib. Kamu bisa langsung menghubungkan endpoint Remote Streamable HTTP https://mcp.karawangdev.com/mcp tanpa install apa pun, atau memakai mode stdio lokal melalui npx -y github:karawangdev/karawang-mcp dengan env KARAWANGDEV_API_KEY.',
  },
  {
    q: 'Dataset apa saja yang bisa diakses lewat MCP ini?',
    a: 'Tersedia 22 dataset Open Karawang termasuk 30 kecamatan, 309 desa/kelurahan beserta kode pos, 12 kawasan industri (KIIC, Suryacipta, KIM, dll), 475 sekolah, 26 rumah sakit, 541 jembatan, kondisi jalan, UMKM, bencana, dan batas GeoJSON.',
  },
];
