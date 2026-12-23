// The state file records, for each resource canola manages, its id, the hash of the spec last
// applied, and the version the resource had right after. It holds no secrets and is committed.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Address, Resource } from "./resource.ts";

export type Entry = { id: string; hash: string; version: string };
export type State = { resources: Record<Address, Entry> };

export function stateAt(path: string): State {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { resources: {} };
}

export function save(state: State, path: string): void {
  const sorted = Object.fromEntries(Object.entries(state.resources).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(path, JSON.stringify({ resources: sorted }, null, 2) + "\n");
}

// Keys are sorted so the same spec always hashes the same.
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, inner]) => [key, canonical(inner)]));
  }
  return value;
}

export function hashOf(resource: Resource): string {
  return createHash("sha256").update(JSON.stringify(canonical(resource.spec))).digest("hex").slice(0, 16);
}
