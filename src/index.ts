#!/usr/bin/env node
/**
 * fraudz-mcp: run Fraudz as a local (stdio) MCP server, relaying to https://fraudz.io/api/mcp.
 *
 *   FRAUDZ_MCP_KEY=fz_mcp_... npx -y fraudz-mcp
 *
 * Create the MCP key in the Fraudz dashboard under your site's Settings → AI assistant access.
 * Apps that support remote MCP servers can connect to https://fraudz.io/api/mcp directly instead.
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { DEFAULT_URL, VERSION, connectRemote, createBridge } from "./bridge.js";

// stdout belongs to the MCP protocol: every message goes to stderr.
const fail = (message: string): never => {
  console.error(`fraudz-mcp: ${message}`);
  process.exit(1);
};

if (process.argv.includes("--version")) {
  console.log(VERSION);
  process.exit(0);
}

const key = process.env.FRAUDZ_MCP_KEY?.trim();
if (!key) fail("set FRAUDZ_MCP_KEY to your site's MCP key (Fraudz dashboard → Settings → AI assistant access).");
if (!key!.startsWith("fz_mcp_")) {
  fail("FRAUDZ_MCP_KEY must be an MCP key (fz_mcp_...), not the secret API key. Create one under Settings → AI assistant access.");
}
const url = process.env.FRAUDZ_MCP_URL?.trim() || DEFAULT_URL;

let remote;
try {
  remote = await connectRemote(key!, url);
} catch (err) {
  fail(`couldn't connect to ${url}: ${err instanceof Error ? err.message : String(err)}`);
}
const server = createBridge(remote!);
await server.connect(new StdioServerTransport());
console.error(`fraudz-mcp ${VERSION}: connected to ${url}`);
