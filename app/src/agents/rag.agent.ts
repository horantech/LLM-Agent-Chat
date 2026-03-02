import { getGeminiModel } from "../llm/gemini.provider.js";
import { retrieveChunks } from "../weaviate/retrieval.js";
import type { RagReferenceData } from "./types.js";

export interface RagResult {
  answer: string;
  data: RagReferenceData | null;
}

const RAG_PROMPT = `You are a helpful assistant. Answer ONLY using the retrieved context below.
Cite sources using the label format shown (e.g., "1- Page 7").
If the context does not contain relevant information, say so clearly and suggest clarifying.
Keep answers concise and grounded in the provided context.

Context:
{context}

User question: {query}

Answer:`;

export async function runRagAgent(query: string): Promise<RagResult> {
  const chunks = await retrieveChunks(query, 5);

  if (chunks.length === 0) {
    return {
      answer: "I could not find relevant entries in the database.",
      data: { type: "rag", references: [] },
    };
  }

  const context = chunks
    .map(
      (c) =>
        `[${c.labelRefs.join(", ")}] fileId: ${c.fileId}\nQ: ${c.question}\nA: ${c.answer}`
    )
    .join("\n\n");

  const references: RagReferenceData["references"] = chunks.map((c) => ({
    fileId: c.fileId,
    pageNumber: c.pageNumber,
    labelRefs: c.labelRefs,
    snippet: c.answer,
  }));

  const model = getGeminiModel();
  const response = await model.invoke([
    { role: "user", content: RAG_PROMPT.replace("{context}", context).replace("{query}", query) },
  ]);

  const answer =
    typeof response.content === "string"
      ? response.content
      : Array.isArray(response.content)
        ? response.content.map((p) => (typeof p === "string" ? p : (p as { text?: string }).text ?? "")).join("")
        : "";

  return {
    answer,
    data: {
      type: "rag",
      references,
      rawObjects: chunks,
    },
  };
}
