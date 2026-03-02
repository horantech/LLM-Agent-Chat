import { getGeminiModel } from "../llm/gemini.provider.js";
import { runRagAgent } from "./rag.agent.js";
import { routeDecision } from "./delegating.agent.js";
import { runChartTool } from "../tools/chartjs.tool.js";
import type { StreamEvent, AgentResultData } from "./types.js";

export async function runAgentGraph(
  query: string,
  onEvent: (event: StreamEvent) => void
): Promise<void> {
  const route = routeDecision(query);
  const data: AgentResultData[] = [];

  const emit = (answer: string, extra: AgentResultData[] = []) => {
    const merged = [...data, ...extra];
    onEvent({ answer, data: merged });
  };

  if (route === "direct") {
    emit("Let me answer that...", []);
    const model = getGeminiModel();
    const stream = await model.stream([
      { role: "user", content: query },
    ]);

    let full = "";
    for await (const chunk of stream) {
      const text =
        typeof chunk.content === "string"
          ? chunk.content
          : Array.isArray(chunk.content)
            ? chunk.content
                .map((p) =>
                  typeof p === "string" ? p : (p as { text?: string }).text ?? ""
                )
                .join("")
            : "";
      full += text;
      emit(full, []);
    }
    return;
  }

  if (route === "rag" || route === "rag+chart") {
    emit("Searching the knowledge base...", []);
    const rag = await runRagAgent(query);
    if (rag.data) data.push(rag.data);
    emit(rag.answer, []);
  }

  if (route === "chart" || route === "rag+chart") {
    if (route === "chart") {
      emit("Generating chart configuration...", []);
    }
    const chart = runChartTool();
    data.push(chart);
    emit(
      route === "chart"
        ? "Here is the chart configuration:"
        : "Here is the chart configuration as well:",
      []
    );
  }
}
