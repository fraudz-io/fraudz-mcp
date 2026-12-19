# Changelog

## 0.1.0 (2026-12-19)

First release.

- Remote MCP endpoint at https://fraudz.io/api/mcp (run by Fraudz) with tools `check_lead`, `check_ip`,
  `check_session`, `get_visitor` and `report_outcome`; per-site MCP key, personal-data masking and permissions.
- `fraudz-mcp`: a local stdio bridge to that endpoint for apps without remote MCP support (`npx -y fraudz-mcp`).
