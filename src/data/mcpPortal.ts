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
    label: 'Remote HTTP (Cursor / Claude Code / Antigravity / Windsurf)',
    desc: 'Tanpa install lokal. Tempel konfigurasi Streamable HTTP langsung ke file konfigurasi MCP client kamu.',
    code: JSON.stringify(
      {
        mcpServers: {
          karawangdev: {
            url: 'https://mcp.karawangdev.com/mcp',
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
    desc: 'Konfigurasi native VS Code Copilot Agent mode via Streamable HTTP atau stdio.',
    code: JSON.stringify(
      {
        servers: {
          karawangdev: {
            type: 'http',
            url: 'https://mcp.karawangdev.com/mcp',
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
    desc: 'Tambahkan langsung dari terminal dalam satu perintah.',
    code: 'claude mcp add --transport http karawangdev https://mcp.karawangdev.com/mcp',
  },
  {
    id: 'stdio-local',
    label: 'Local Stdio (npx GitHub)',
    desc: 'Alternatif lokal memakai Node.js >= 20 tanpa dependensi runtime tambahan.',
    code: JSON.stringify(
      {
        mcpServers: {
          karawangdev: {
            command: 'npx',
            args: ['-y', 'github:karawangdev/karawang-mcp'],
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
    q: 'Apakah harus install package secara lokal untuk memakainya?',
    a: 'Tidak wajib. Kamu bisa langsung menghubungkan endpoint Remote Streamable HTTP https://mcp.karawangdev.com/mcp tanpa install apa pun, atau memakai mode stdio lokal melalui npx -y github:karawangdev/karawang-mcp.',
  },
  {
    q: 'Apakah KarawangDev MCP membutuhkan API key?',
    a: 'Tidak. Seluruh endpoint baca publik ekosistem KarawangDev terbuka gratis tanpa login atau API key.',
  },
  {
    q: 'Dataset apa saja yang bisa diakses lewat MCP ini?',
    a: 'Tersedia 22 dataset Open Karawang termasuk 30 kecamatan, 309 desa/kelurahan beserta kode pos, 12 kawasan industri (KIIC, Suryacipta, KIM, dll), 475 sekolah, 26 rumah sakit, 541 jembatan, kondisi jalan, UMKM, bencana, dan batas GeoJSON.',
  },
];
