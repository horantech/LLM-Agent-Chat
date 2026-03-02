import "dotenv/config";
import { createInterface } from "readline";
import { ensureEnv } from "../config/env.js";
import { isWeaviateReachable } from "../weaviate/weaviate.client.js";
import { runAgentGraph } from "../agents/graph.js";
import { formatEvent } from "../streaming/stream.format.js";

async function main(): Promise<void> {
  try {
    ensureEnv();
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }

  const ok = await isWeaviateReachable();
  if (!ok) {
    console.error("Weaviate is not reachable. Run: npm run weaviate:up");
    process.exit(1);
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });

  const ask = (): void => {
    rl.question("You: ", async (query) => {
      if (!query.trim()) {
        ask();
        return;
      }
      if (query.toLowerCase() === "exit" || query.toLowerCase() === "quit") {
        rl.close();
        process.exit(0);
      }

      process.stdout.write("Assistant: ");

      try {
        await runAgentGraph(query, (event) => {
          process.stdout.write(formatEvent(event));
        });
      } catch (e) {
        console.error("\nError:", (e as Error).message);
      }

      process.stdout.write("\n");
      ask();
    });
  };

  console.log("LLM Agent Chat. Type your query. 'exit' to quit.\n");
  ask();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
