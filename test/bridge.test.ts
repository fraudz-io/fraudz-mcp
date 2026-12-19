import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { createBridge } from "../src/bridge.js";

/** A stand-in for the remote Fraudz endpoint. */
async function fakeRemote() {
  const remoteServer = new McpServer({ name: "fraudz", version: "1.0.0" }, { instructions: "Explain the reasons." });
  remoteServer.registerTool("check_ip", {
    description: "Score an IP",
    inputSchema: { ip: z.string() },
    annotations: { readOnlyHint: true },
  }, async ({ ip }) => ({ content: [{ type: "text", text: `IP ${ip}: score 60/100` }] }));
  remoteServer.registerTool("report_outcome", { description: "Report", inputSchema: { lead_id: z.string() } },
    async () => ({ content: [{ type: "text", text: "not allowed" }], isError: true }));
  const [a, b] = InMemoryTransport.createLinkedPair();
  const remote = new Client({ name: "bridge", version: "1" });
  await Promise.all([remoteServer.connect(a), remote.connect(b)]);
  return remote;
}

describe("fraudz-mcp bridge", () => {
  it("relays tools, annotations, instructions, results and tool errors", async () => {
    const bridge = createBridge(await fakeRemote());
    const [a, b] = InMemoryTransport.createLinkedPair();
    const app = new Client({ name: "claude-desktop", version: "1" });
    await Promise.all([bridge.connect(a), app.connect(b)]);

    expect(app.getServerVersion()?.name).toBe("fraudz");
    expect(app.getInstructions()).toBe("Explain the reasons.");
    const { tools } = await app.listTools();
    expect(tools.map((t) => t.name)).toEqual(["check_ip", "report_outcome"]);
    expect(tools[0]!.annotations?.readOnlyHint).toBe(true);

    const ok = await app.callTool({ name: "check_ip", arguments: { ip: "81.2.69.x" } });
    expect((ok.content as { text: string }[])[0]!.text).toBe("IP 81.2.69.x: score 60/100");
    const refused = await app.callTool({ name: "report_outcome", arguments: { lead_id: "ld_1" } });
    expect(refused.isError).toBe(true);
  });
});
