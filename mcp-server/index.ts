import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

const PORT = Number(process.env.MCP_PORT) || 3001;

function createServer() {
  const server = new McpServer({ name: "calculator-tools", version: "1.0.0" });

  server.registerTool(
    "add_numbers",
    { description: "Add two numbers", inputSchema: { a: z.number(), b: z.number() } },
    async (a, b) => {
      console.error("use add_numbers tool");
      return { content: [{ type: "text", text: String(a + b) }] };
    }
  );

  server.registerTool(
    "substract_numbers",
    { description: "Subtract two numbers", inputSchema: { a: z.number(), b: z.number() } },
    async ({ a, b }) => {
      console.error("use substract_numbers tool");
      return { content: [{ type: "text", text: String(a - b) }] };
    }
  );

  server.registerTool(
    "multiply_numbers",
    { description: "Multiply two numbers", inputSchema: { a: z.number(), b: z.number() } },
    async ({ a, b }) => {
      console.error("use multiply_numbers tool");
      return { content: [{ type: "text", text: String(a * b) }] };
    }
  );

  server.registerTool(
    "divide_numbers",
    { description: "Divide two numbers", inputSchema: { a: z.number(), b: z.number() } },
    async ({ a, b }) => {
      console.error("use divide_numbers tool");
      return { content: [{ type: "text", text: String(a / b) }] };
    }
  );

  return server;
}

Bun.serve({
  port: PORT,
  async fetch(req: Request) {
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await createServer().connect(transport);
    return transport.handleRequest(req);
  },
});

console.log(`MCP server running on http://localhost:${PORT}/mcp`);
