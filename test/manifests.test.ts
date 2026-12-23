import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { resourcesIn } from "../src/manifests.ts";

function repo(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "canola-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe("manifests", () => {
  it("reads manifests and Agent Skills as resources", () => {
    const root = repo({
      "linear/labels.yaml": "kind: IssueLabel\nname: area\nspec:\n  name: Area\n",
      ".agents/skills/sort-issue/SKILL.md": "---\nname: sort-issue\ndescription: Sorts.\nmetadata:\n  title: Sort issue\n  team: ENG\n---\nDo it.\n",
    });
    expect(resourcesIn(root)).toEqual([
      { kind: "IssueLabel", name: "area", spec: { name: "Area" } },
      { kind: "AgentSkill", name: "sort-issue", spec: { title: "Sort issue", body: "Do it.", team: "ENG" } },
    ]);
  });

  it("refuses a manifest with fields outside kind, name and spec", () => {
    const root = repo({ "linear/x.yaml": "kind: IssueLabel\nname: area\nspec: {}\ncolour: red\n" });
    expect(() => resourcesIn(root)).toThrow(/x.yaml document 1/);
  });

  it("refuses the same resource declared twice", () => {
    const root = repo({ "linear/x.yaml": "kind: IssueLabel\nname: a\nspec: {}\n---\nkind: IssueLabel\nname: a\nspec: {}\n" });
    expect(() => resourcesIn(root)).toThrow(/declared twice/);
  });
});
