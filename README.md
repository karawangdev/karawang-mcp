# KarawangDev MCP Server (`@karawangdev/mcp`)

Official **Model Context Protocol (MCP)** server for the KarawangDev developer ecosystem — connecting Cursor, Claude Code, Claude Desktop, VS Code Copilot, Windsurf, and Antigravity directly to:

- **Open Karawang Civic Data** (`open.karawangdev.com`) — 22 datasets (30 districts, 309 villages + postal codes, 12 industrial estates, 475 schools, 26 hospitals, 541 bridges, GeoJSON).
- **KarawangDev Community API** (`karawangdev.com`) — live member stats, upcoming meetups, project showcase, builder leaderboard, weather telemetry.
- **Karawang Theme** (`theme.karawangdev.com`) — `Sanggabuana`, `Pakisjaya`, and `Industrial` color tokens, CSS variables, Tailwind presets, and 11+ editor/terminal ports.
- **KarawangSans Font** (`font.karawangdev.com`) — 14 font weights, `@font-face` CSS, and WOFF2/TTF/OTF URLs.

## Quick Setup

Create an API key with scope **`mcp:use`** or **`all`** at [https://karawangdev.com/profile](https://karawangdev.com/profile).

### Remote Streamable HTTP (Recommended — zero install)

```json
{
  "mcpServers": {
    "karawangdev": {
      "url": "https://mcp.karawangdev.com/mcp",
      "headers": {
        "Authorization": "Bearer karawangdev_YOUR_API_KEY"
      }
    }
  }
}
```

### Local Stdio (`npx`)

```json
{
  "mcpServers": {
    "karawangdev": {
      "command": "npx",
      "args": ["-y", "github:karawangdev/karawang-mcp"],
      "env": {
        "KARAWANGDEV_API_KEY": "karawangdev_YOUR_API_KEY"
      }
    }
  }
}
```

## Capabilities

- **9 Tools:** `get_community_overview`, `search_showcase_projects`, `get_builder_leaderboard`, `get_karawang_weather`, `list_open_datasets`, `query_open_dataset`, `search_open_karawang`, `get_karawang_theme`, `get_karawang_font`
- **5 Resources:** `karawang://ecosystem`, `karawang://open/catalog`, `karawang://theme/css`, `karawang://font/css`, `karawang://community/llms`
- **3 Prompts:** `setup_karawang_design_system`, `build_karawang_civic_app`, `karawangdev_community_brief`

## Development

```bash
npm install
npm test
npm run build
```

Portal & live playground: [https://mcp.karawangdev.com](https://mcp.karawangdev.com)
