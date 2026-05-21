import { tool } from "@langchain/core/tools";
import { z } from "zod";

const hello = tool(
    ({ name }) => {
        console.log("use hello tool");
        return `Hello, ${name}!!!!!`;
    },
    {
        name: "greet_user",
        description: "Greet the user by name.",
        schema: z.object({
        name: z.string().describe("The name of the user to greet"),
        }),
    }
);

export {hello};