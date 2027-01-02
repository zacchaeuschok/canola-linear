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
  it("reads manifests, the repo's skills and Canola's skills, each ending with the protocol", () => {
    const root = repo({
      "linear/labels.yaml": "kind: IssueLabel\nname: area\nspec:\n  name: Area\n",
      ".agents/skills/sort-issue/SKILL.md": "---\nname: sort-issue\ndescription: Sorts.\nmetadata:\n  title: Sort issue\n  team: ENG\n---\nDo it.\n",
    });
    const resources = resourcesIn(root);
    expect(resources[0]).toEqual({ kind: "IssueLabel", name: "area", spec: { name: "Area" } });
    expect(resources.slice(1).map((resource) => resource.name)).toEqual(["sort-issue", "brief", "capture", "reconcile", "remind", "report"]);
    expect(resources[1].spec).toMatchObject({ title: "Sort issue", team: "ENG" });
    for (const skill of resources.slice(1)) {
      expect(String(skill.spec.body)).toMatch(/\n\n## Rules\n[\s\S]*### title-verb \(fix\)[\s\S]*\n\n## Protocol\n[\s\S]*Sources are read-only[\s\S]*\n\n## Tracker: Linear\n/);
    }
  });

  it("adds an AgentSkill manifest's fields, such as the team, to the skill of the same name", () => {
    const root = repo({ "linear/skills.yaml": "kind: AgentSkill\nname: reconcile\nspec:\n  team: ENG\n" });
    const reconcile = resourcesIn(root).find((resource) => resource.name === "reconcile")!;
    expect(reconcile.spec).toMatchObject({ title: "Reconcile", team: "ENG" });
    expect(String(reconcile.spec.body)).toMatch(/## Protocol/);
  });

  it("refuses an AgentSkill manifest that names no skill file", () => {
    const root = repo({ "linear/skills.yaml": "kind: AgentSkill\nname: missing\nspec:\n  team: ENG\n" });
    expect(() => resourcesIn(root)).toThrow(/name no skill file: missing/);
  });

  it("refuses a skill whose frontmatter name differs from its folder", () => {
    const root = repo({ "linear/x.yaml": "", ".agents/skills/a/SKILL.md": "---\nname: b\ndescription: B.\n---\nDo it.\n" });
    expect(() => resourcesIn(root)).toThrow(/skill a is named b/);
  });

  it("refuses a repo skill named like one of Canola's", () => {
    const root = repo({ "linear/x.yaml": "", ".agents/skills/capture/SKILL.md": "---\nname: capture\ndescription: C.\n---\nDo it.\n" });
    expect(() => resourcesIn(root)).toThrow(/AgentSkill\/capture is declared twice/);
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
