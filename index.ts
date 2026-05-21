import { createAgent, humanInTheLoopMiddleware } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { model } from "./llm";
import { Command } from "@langchain/langgraph";

// ตัวอย่างการใช้ MCP Client แบบ HTTP transport
// const mcpClient = new MultiServerMCPClient({
//   calculator: {
//     transport: "http",
//     url: "http://localhost:3001/mcp",
//   },
// });

const mcpClient = new MultiServerMCPClient({
  calculator: {
    transport: "stdio",
    command: "bun",
    args: ["run", "mcp-server/local.ts"],
  },
});

const tools = await mcpClient.getTools();
const agent = createAgent(
  {
   model, 
   tools,
   middleware: [
        humanInTheLoopMiddleware({
            interruptOn: {
                add_numbers: true,
                execute_sql: {
                    allowedDecisions: ["approve", "reject"],
                    // No editing allowed
                    description: "add numbers tool execution requires approval.",
                },
                // Safe operation, no approval needed
                read_data: false,
            },
            // Prefix for interrupt messages - combined with tool name and args to form the full message
            // e.g., "Tool execution pending approval: execute_sql with query='DELETE FROM...'"
            // Individual tools can override this by specifying a "description" in their interrupt config
            descriptionPrefix: "Tool execution pending approval",
        }),
    ],
    // Human-in-the-loop requires checkpointing to handle interrupts.
    // In production, use a persistent checkpointer like AsyncPostgresSaver.
    checkpointer: new MemorySaver(),
  }
);

const config = { configurable: { thread_id: "calc_session_001" } };

console.log("Agent start thinking...");

let interrupt: any = null;
for await (const [mode, chunk] of await agent.stream(
    { messages: [{role: "system", content: "output should be 'The answer is {result}!'"}, { role: "user", content: "(50 + 20) * 2 = ?" }] },
    { ...config, streamMode: ["updates", "messages"] }
)) {
    if (mode === "messages") {
        // แสดงเฉพาะ token ของ LLM — ข้ามผลลัพธ์ที่ได้จาก tool (tool message)
        const [token] = chunk;
        if (token.type === "ai" && typeof token.content === "string") {
            process.stdout.write(token.content);
        }
    } else if (mode === "updates") {
        // Check for interrupt — เก็บไว้ใช้ถามผู้ใช้ต่อ
        if ("__interrupt__" in chunk) {
            interrupt = (chunk as any).__interrupt__[0];
        }
    }
}

// ถ้ามี interrupt: ถามผู้ใช้ทาง terminal ว่าจะ approve หรือ reject แต่ละ tool call
if (interrupt) {
    const decisions = interrupt.value.actionRequests.map(
        (action: { name: string; args: Record<string, any> }) => {
            console.log(`\n\n🛑 Agent ขอเรียก tool: ${action.name}(${JSON.stringify(action.args)})`);
            const answer = (prompt("👉 [a]pprove / [r]eject: ") ?? "a").trim().toLowerCase();
            if (answer === "r") {
                const message = prompt("   เหตุผลที่ปฏิเสธ: ") ?? "ผู้ใช้ปฏิเสธ";
                return { type: "reject", message };
            }
            return { type: "approve" };
        }
    );

    // Resume with streaming after human decision
    for await (const [mode, chunk] of await agent.stream(
        new Command({ resume: { decisions } }),
        { ...config, streamMode: ["updates", "messages"] }
    )) {
        if (mode === "messages") {
            // แสดงเฉพาะ token ของ LLM — ข้ามผลลัพธ์ที่ได้จาก tool (tool message)
            const [token] = chunk;
            if (token.type === "ai" && typeof token.content === "string") {
                process.stdout.write(token.content);
            }
        }
    }
}

// const response = await agent.invoke(
//   {
//     messages: [{ role: "user", content: "(50 + 20) * 2 = ?" }],
//   }, 
//   config
// );

// console.log("Agent response:", response.messages.at(-1)?.content);

await mcpClient.close();

// ปิด process ให้จบ ไม่ค้าง terminal (กัน subprocess MCP / connection ค้าง event loop)
process.exit(0);