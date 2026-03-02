import { getWeaviateClient } from "./weaviate.client.js";

const CLASS_NAME = "QnAChunk";
const TENANT = "tenantA";

export interface QnAChunk {
  fileId: string;
  question: string;
  answer: string;
  pageNumber: string[];
}

export interface RetrievedChunk extends QnAChunk {
  labelRefs: string[];
}

function similarityScore(query: string, text: string): number {
  const q = query.toLowerCase().split(/\s+/);
  const t = text.toLowerCase();
  let score = 0;
  for (const w of q) {
    if (w.length < 2) continue;
    if (t.includes(w)) score += 1;
  }
  return score;
}

function buildLabelRefs(chunks: QnAChunk[]): Map<string, string[]> {
  const fileIds = [...new Set(chunks.map((c) => c.fileId))];
  const fileIdToIndex = new Map(fileIds.map((id, i) => [id, i + 1]));
  const result = new Map<string, string[]>();

  for (const c of chunks) {
    const idx = fileIdToIndex.get(c.fileId)!;
    const refs = (c.pageNumber || []).map((p) => `${idx}- Page ${p}`);
    result.set(c.fileId + "|" + c.answer, refs);
  }
  return result;
}

export async function retrieveChunks(
  query: string,
  limit = 5
): Promise<RetrievedChunk[]> {
  const client = getWeaviateClient();

  const result = await client.graphql
    .get()
    .withClassName(CLASS_NAME)
    .withFields("fileId question answer pageNumber")
    .withTenant(TENANT)
    .withLimit(50)
    .do();

  const objs = (result.data?.Get?.[CLASS_NAME] ?? []) as QnAChunk[];

  if (objs.length === 0) return [];

  const scored = objs.map((o) => ({
    chunk: o,
    score:
      similarityScore(query, o.question) * 2 + similarityScore(query, o.answer),
  }));

  scored.sort((a, b) => b.score - a.score);

  const top = scored
    .filter((s) => s.score > 0)
    .slice(0, limit)
    .map((s) => s.chunk);

  const labelMap = buildLabelRefs(top);

  return top.map((c) => ({
    ...c,
    labelRefs: labelMap.get(c.fileId + "|" + c.answer) ?? [],
  }));
}
