import { getWeaviateClient } from "./weaviate.client.js";

const CLASS_NAME = "QnAChunk";

export async function createSchema(): Promise<void> {
  const client = getWeaviateClient();

  const classObj = {
    class: CLASS_NAME,
    multiTenancyConfig: { enabled: true },
    properties: [
      {
        name: "fileId",
        dataType: ["string"],
        moduleConfig: {},
      },
      {
        name: "question",
        dataType: ["text"],
      },
      {
        name: "answer",
        dataType: ["text"],
      },
      {
        name: "pageNumber",
        dataType: ["text[]"],
      },
    ],
  };

  try {
    await client.schema.classCreator().withClass(classObj).do();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already exists")) {
      throw e;
    }
  }
}
