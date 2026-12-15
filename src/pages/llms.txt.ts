import type { APIRoute } from 'astro';
import { MCP_ENDPOINT, PROMPTS, REPO_URL, RESOURCES, SERVER_INFO, SITE_ORIGIN, TOOLS } from '../data/mcpPortal';

export const prerender = true;

export const GET: APIRoute = () => {
  const lines = [
    `# ${SERVER_INFO.title} (${SERVER_INFO.name})`,
    '',
    `> Official Model Context Protocol (MCP) server for the KarawangDev ecosystem: Open Karawang civic datasets, community telemetry/events/showcase, Karawang Theme tokens, and KarawangSans font.`,
    '',
    `- Website: ${SITE_ORIGIN}/`,
    `- Streamable HTTP MCP Endpoint: ${MCP_ENDPOINT}`,
    `- Authentication: Required (Authorization: Bearer <key> or X-API-Key: <key>, scope mcp:use or all from https://karawangdev.com/profile)`,
    `- MCP Discovery Card: ${SITE_ORIGIN}/.well-known/mcp.json`,
    `- Local Stdio CLI: KARAWANGDEV_API_KEY=<key> npx -y github:karawangdev/karawang-mcp`,
    `- Repository: ${REPO_URL}`,
    '',
    `## Tools (${TOOLS.length})`,
    ...TOOLS.map((t) => `- ${t.name}: ${t.description}`),
    '',
    `## Resources (${RESOURCES.length})`,
    ...RESOURCES.map((r) => `- ${r.uri} (${r.mimeType}): ${r.description}`),
    '',
    `## Prompts (${PROMPTS.length})`,
    ...PROMPTS.map((p) => `- ${p.name}: ${p.description}`),
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
