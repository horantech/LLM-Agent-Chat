import "dotenv/config";
import { createSchema } from "./schema.js";
import { getWeaviateClient, isWeaviateReachable } from "./weaviate.client.js";

const CLASS_NAME = "QnAChunk";
const TENANT = "tenantA";

const SEED_OBJECTS = [
  {
    fileId: "sop-shopfloor-001",
    question: "How do we handle machine downtime?",
    answer:
      "Operators must log downtime reason and notify maintenance within 10 minutes.",
    pageNumber: ["3"],
  },
  {
    fileId: "safety-guidelines-014",
    question: "PPE requirement for welding station?",
    answer:
      "Welding helmet shade 10+, gloves, and flame resistant jacket required.",
    pageNumber: ["7", "8"],
  },
  {
    fileId: "quality-manual-002",
    question: "What is the inspection sampling rule?",
    answer:
      "Use AQL 1.0 for critical components and AQL 2.5 for non critical.",
    pageNumber: ["12"],
  },
];

async function main(): Promise<void> {
  const ok = await isWeaviateReachable();
  if (!ok) {
    console.error("Weaviate is not reachable. Start docker compose and retry.");
    process.exit(1);
  }

  console.log("Creating schema...");
  await createSchema();
  console.log("Schema created.");

  const client = getWeaviateClient();

  try {
    await client.schema
      .tenantsCreator(CLASS_NAME, [{ name: TENANT }])
      .do();
    console.log(`Tenant ${TENANT} created.`);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes("already exists")) {
      throw e;
    }
    console.log(`Tenant ${TENANT} already exists.`);
  }

  for (const obj of SEED_OBJECTS) {
    await client.data
      .creator()
      .withClassName(CLASS_NAME)
      .withProperties(obj)
      .withTenant(TENANT)
      .do();
    console.log(`Inserted: ${obj.fileId}`);
  }

  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
