import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { adopt, apply, complete, ordered, planFor, type Kinds } from "../src/engine/plan.ts";
import type { Live, Provider, Resource } from "../src/engine/resource.ts";
import { hashOf, stateAt, type State } from "../src/engine/state.ts";

// A provider over an in-memory table, standing in for Linear.
function fake(kind: string, table: Map<string, { name: string; version: string }>): Provider {
  let next = 0;
  const live = (id: string): Live | null => (table.has(id) ? { id, version: table.get(id)!.version } : null);
  return {
    kind,
    references: (resource) => (resource.spec.parent ? [`${kind}/${resource.spec.parent}`] : []),
    faults: async () => [],
    find: async (resource) => live([...table].find(([, row]) => row.name === resource.spec.name)?.[0] ?? ""),
    read: async (id) => live(id),
    create: async (resource) => {
      const id = `id${++next}`;
      table.set(id, { name: String(resource.spec.name), version: "v1" });
      return live(id)!;
    },
    update: async (id) => {
      table.get(id)!.version += "+";
      return live(id)!;
    },
  };
}

const label = (name: string, spec: Record<string, unknown> = {}): Resource => ({ kind: "Label", name, spec: { name, ...spec } });
const statePath = () => join(mkdtempSync(join(tmpdir(), "canola-")), "state.json");

describe("engine", () => {
  it("orders resources after the ones they point at", () => {
    const kinds: Kinds = { providers: [fake("Label", new Map())], manual: [] };
    expect(ordered([label("child", { parent: "group" }), label("group")], kinds).map((r) => r.name)).toEqual(["group", "child"]);
  });

  it("creates, then shows nothing to do, then updates when the repo changes", async () => {
    const table = new Map();
    const kinds: Kinds = { providers: [fake("Label", table)], manual: [] };
    const path = statePath();
    const state = stateAt(path);
    const declared = [label("infra")];
    await apply(await planFor(declared, kinds, state), kinds, state, path, () => {});
    expect((await planFor(declared, kinds, state)).map((a) => a.verb)).toEqual(["none"]);
    const changed = [label("infra", { description: "new words" })];
    expect((await planFor(changed, kinds, state)).map((a) => a.verb)).toEqual(["update"]);
  });

  it("reports drift when someone changes the resource in Linear", async () => {
    const table = new Map([["id9", { name: "infra", version: "v2" }]]);
    const kinds: Kinds = { providers: [fake("Label", table)], manual: [] };
    const resource = label("infra");
    const state: State = { resources: { "Label/infra": { id: "id9", hash: hashOf(resource), version: "v1" } } };
    const [action] = await planFor([resource], kinds, state);
    expect(action).toMatchObject({ verb: "update", drift: true });
  });

  it("adopts what already exists without changing it", async () => {
    const table = new Map([["id9", { name: "infra", version: "v1" }]]);
    const kinds: Kinds = { providers: [fake("Label", table)], manual: [] };
    const path = statePath();
    const state = stateAt(path);
    expect(await adopt([label("infra")], kinds, state, path)).toEqual(["Label/infra"]);
    expect(table.get("id9")!.version).toBe("v1");
    expect(state.resources["Label/infra"].id).toBe("id9");
  });

  it("lists manual steps until a person completes them, and again when the repo changes them", async () => {
    const kinds: Kinds = { providers: [], manual: [{ kind: "Guidance", steps: () => "paste it" }] };
    const path = statePath();
    const state = stateAt(path);
    const style = { kind: "Guidance", name: "style", spec: { text: "short" } };
    expect((await planFor([style], kinds, state))[0]).toMatchObject({ verb: "manual", note: "new", steps: "paste it" });
    await complete("Guidance/style", [style], kinds, state, path);
    expect((await planFor([style], kinds, state))[0].verb).toBe("none");
    const changed = { ...style, spec: { text: "shorter" } };
    expect((await planFor([changed], kinds, state))[0]).toMatchObject({ verb: "manual", note: "repo changed" });
  });

  it("completes a manual step only once it exists in Linear, and lists it again if it goes", async () => {
    const existing = new Set<string>();
    const kinds: Kinds = {
      providers: [],
      manual: [{ kind: "Automation", steps: () => "create it", find: async (r) => (existing.has(r.name) ? { id: "a1", version: "v1" } : null) }],
    };
    const path = statePath();
    const state = stateAt(path);
    const sort = { kind: "Automation", name: "sort", spec: {} };
    await expect(complete("Automation/sort", [sort], kinds, state, path)).rejects.toThrow(/not in Linear yet/);
    existing.add("sort");
    await complete("Automation/sort", [sort], kinds, state, path);
    expect(state.resources["Automation/sort"].id).toBe("a1");
    existing.clear();
    expect((await planFor([sort], kinds, state))[0]).toMatchObject({ verb: "manual", note: "gone from Linear" });
  });
});
