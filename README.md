# Fraudz MCP server

[![npm](https://img.shields.io/npm/v/fraudz-mcp)](https://www.npmjs.com/package/fraudz-mcp)
[![CI](https://github.com/fraudz-io/fraudz-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/fraudz-io/fraudz-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](https://github.com/fraudz-io/fraudz-mcp/blob/main/LICENSE)

Let AI assistants such as **Claude, Cursor and VS Code** check leads, IPs and visits with
[Fraudz](https://fraudz.io), which detects **AI bots, fake leads and click fraud** and explains every score.

Ask things like *"Is the lead jane@acme-corp.co from 3.5.140.50 real?"* or *"Why was session s_8bbe… flagged?"*
and the assistant answers with the score and the reasons behind it.

## You control what assistants can see and do

AI assistant access is **off by default** and set per site in the Fraudz dashboard, under
**Settings → AI assistant access**:

- Turning it on creates an **MCP key** (`fz_mcp_...`), separate from your secret API key. Create a new key or turn
  access off at any time; the old key stops working at once.
- **Personal data is masked** unless you allow sharing it: assistants see `j***@acme.com`, `+16 *** 00` and
  `81.2.69.x`, with every score and reason.
- **Scoring new leads** and **reporting outcomes** each need their own switch. Checking IPs, visits and visitor
  history is always allowed while access is on.

These rules are enforced by Fraudz's servers, not by this package.

## Connect

### Apps with remote MCP servers (recommended)

Fraudz runs the MCP server for you at **`https://fraudz.io/api/mcp`**. Nothing to install.

**Claude Code**

```bash
claude mcp add --transport http fraudz https://fraudz.io/api/mcp --header "Authorization: Bearer fz_mcp_..."
```

**Cursor, VS Code and other apps** (`mcp.json` / settings)

```json
{
  "mcpServers": {
    "fraudz": {
      "url": "https://fraudz.io/api/mcp",
      "headers": { "Authorization": "Bearer fz_mcp_..." }
    }
  }
}
```

### Apps that only run local servers (Claude Desktop and others)

This package is a small local bridge to the same endpoint. Add to your app's MCP configuration (Claude Desktop:
*Settings → Developer → Edit Config*, `claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "fraudz": {
      "command": "npx",
      "args": ["-y", "fraudz-mcp"],
      "env": { "FRAUDZ_MCP_KEY": "fz_mcp_..." }
    }
  }
}
```

Needs Node.js 18 or later.

## Tools

| Tool | What it does | Needs |
|---|---|---|
| `check_ip` | Score an IP: hosting, Tor, VPN, country, network and your rules | access on |
| `check_session` | Score and reasons for a visit recorded by the Fraudz tag | access on |
| `get_visitor` | A browser's visits, IPs and recent scores | access on |
| `check_lead` | Score a lead from its email and/or phone (stored, can count towards your plan) | "Allow scoring new leads" |
| `report_outcome` | Mark a lead genuine or fraud (genuine leads go to your ad platforms as conversions) | "Allow reporting outcomes" |

Results start with a plain-language summary (score, decision, what to do, every reason with its points),
followed by the full result as JSON.

## Configuration (bridge)

| Variable | |
|---|---|
| `FRAUDZ_MCP_KEY` | Your site's MCP key (`fz_mcp_...`). Required. |
| `FRAUDZ_MCP_URL` | Defaults to `https://fraudz.io/api/mcp`. |

## Links

- Docs: https://fraudz.io/docs/#mcp
- Client libraries: [Python](https://github.com/fraudz-io/fraudz-python) · [PHP](https://github.com/fraudz-io/fraudz-php) · [Node.js](https://github.com/fraudz-io/fraudz-nodejs)
- News: [@fraudz_io on X](https://x.com/fraudz_io)
- Support: hello@fraudz.io · Security reports: security@fraudz.io

MIT licensed. Made by [Fraudz](https://fraudz.io).
