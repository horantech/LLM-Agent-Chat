import type { RouteDecision } from "./types.js";

const RAG_KEYWORDS = [
  "based on document",
  "from file",
  "from the manual",
  "what does the manual say",
  "reference",
  "what does the safety",
  "what does the quality",
  "ppe",
  "welding",
  "inspection",
  "sampling",
  "downtime",
  "sop",
  "guideline",
  "safety",
  "quality",
];

const CHART_KEYWORDS = [
  "chart",
  "plot",
  "graph",
  "bar chart",
  "line chart",
  "generate a chart",
  "chart config",
];

export function routeDecision(query: string): RouteDecision {
  const q = query.toLowerCase();

  const needsRag = RAG_KEYWORDS.some((k) => q.includes(k));
  const needsChart = CHART_KEYWORDS.some((k) => q.includes(k));

  if (needsRag && needsChart) return "rag+chart";
  if (needsRag) return "rag";
  if (needsChart) return "chart";
  return "direct";
}
