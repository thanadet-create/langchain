import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Create server instance
const server = new McpServer({
  name: "calculator-tools",
  version: "1.0.0",
});

// Register tools
server.registerTool(
  "add_numbers",
  {
    description: "Add two numbers",
    inputSchema: {
      a: z.number().describe("The first number"),
      b: z.number().describe("The second number"),
    },
  },
  async (a, b) => {
    console.error("use add_numbers tool");
    return {
      content: [
        {
          type: "text",
          text: String(a + b),
        },
      ],
    };
  }
);

server.registerTool(
  "substract_numbers",
  {
    description: "Subtract two numbers",
    inputSchema: {
      a: z.number().describe("The first number"),
      b: z.number().describe("The second number"),
    },
  },
  async ({ a, b }) => {
    console.error("use substract_numbers tool");
    return {
      content: [
        {
          type: "text",
          text: String(a - b),
        },
      ],
    };
  }
);

server.registerTool(
  "multiply_numbers",
  {
    description: "Multiply two numbers",
    inputSchema: {
      a: z.number().describe("The first number"),
      b: z.number().describe("The second number"),
    },
  },
  async ({ a, b }) => {
    console.error("use multiply_numbers tool");
    return {
      content: [
        {
          type: "text",
          text: String(a * b),
        },
      ],
    };
  }
);

server.registerTool(
  "divide_numbers",
  {
    description: "Divide two numbers",
    inputSchema: {
      a: z.number().describe("The first number"),
      b: z.number().describe("The second number"),
    },
  },
  async ({ a, b }) => {
    console.error("use divide_numbers tool");
    return {
      content: [
        {
          type: "text",
          text: String(a / b),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});