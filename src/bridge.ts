/**
 * A local (stdio) MCP server that relays to the remote Fraudz MCP endpoint (https://fraudz.io/api/mcp).
 *
 * Fraudz runs the tools, permissions and personal-data masking on its servers; this bridge only connects
 * apps that can't talk to remote MCP servers (for example Claude Desktop) to that endpoint.
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

export const VERSION = "0.1.0";
export const DEFAULT_URL = "https://fraudz.io/api/mcp";

/** Connect to the remote Fraudz MCP endpoint with an MCP key (fz_mcp_...). */
export async function connectRemote(key: string, url: string = DEFAULT_URL): Promise<Client> {
  const transport = new StreamableHTTPClientTransport(new URL(url), {
    requestInit: { headers: { Authorization: `Bearer ${key}`, "User-Agent": `fraudz-mcp/${VERSION}` } },
  });
  const client = new Client({ name: "fraudz-mcp-bridge", version: VERSION });
  await client.connect(transport);
  return client;
}

/** A local MCP server whose tools are the remote endpoint's tools. */
export function createBridge(remote: Client): Server {
  const info = remote.getServerVersion();
  const instructions = remote.getInstructions();
  const server = new Server(
    { name: info?.name ?? "fraudz", version: info?.version ?? VERSION },
    { capabilities: { tools: {} }, ...(instructions ? { instructions } : {}) },
  );
  server.setRequestHandler(ListToolsRequestSchema, async (request) => remote.listTools(request.params));
  server.setRequestHandler(CallToolRequestSchema, async (request) => remote.callTool(request.params));
  return server;
}
