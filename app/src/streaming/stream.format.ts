import type { StreamEvent } from "../agents/types.js";

export function formatEvent(event: StreamEvent): string {
  return JSON.stringify(event) + "\n";
}
