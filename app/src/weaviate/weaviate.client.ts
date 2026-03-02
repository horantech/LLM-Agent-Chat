import { weaviateV2 } from "weaviate-client";
import { env } from "../config/env.js";

function getClientParams() {
  const url = new URL(env.WEAVIATE_URL);
  return {
    host: url.hostname + (url.port ? `:${url.port}` : ":8080"),
    scheme: (url.protocol === "https:" ? "https" : "http") as "http" | "https",
  };
}

let client: ReturnType<typeof weaviateV2.client> | null = null;

// Explicit return avoids TS2742 (inferred type references internal module)
export function getWeaviateClient(): ReturnType<typeof weaviateV2.client> {
  if (!client) {
    client = weaviateV2.client(getClientParams());
  }
  return client;
}

export async function isWeaviateReachable(): Promise<boolean> {
  try {
    const c = getWeaviateClient();
    return await c.misc.readyChecker().do();
  } catch {
    return false;
  }
}
