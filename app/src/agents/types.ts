export type RagReference = {
  fileId: string;
  pageNumber: string[];
  labelRefs: string[];
  snippet?: string;
};

export type RagReferenceData = {
  type: "rag";
  references: RagReference[];
  rawObjects?: object[];
};

export type ChartJsData = {
  type: "chart";
  chartConfig: object;
};

export type AgentResultData = RagReferenceData | ChartJsData;

export type StreamEvent = {
  answer: string;
  data: AgentResultData[];
};

export type RouteDecision = "direct" | "rag" | "chart" | "rag+chart";
