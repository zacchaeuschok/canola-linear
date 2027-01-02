import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { problemsIn, rulesFor, rulesSection, starterConfig, type Issue } from "../src/rules.ts";

function repo(config?: string): string {
  const root = mkdtempSync(join(tmpdir(), "canola-"));
  if (config !== undefined) writeFileSync(join(root, "canola.yaml"), config);
  return root;
}

const issue = (fields: Partial<Issue>): Issue => ({
  identifier: "ENG-1",
  title: "Fix the login crash",
  assignee: "Sam Lee",
  state: "Todo",
  stateType: "unstarted",
  dueDate: null,
  workstreams: ["Bug"],
  teamHasWorkstreams: true,
  ...fields,
});

const today = new Date("2027-01-04T00:00:00Z");

describe("rules", () => {
  it("writes a starter canola.yaml that changes nothing until a line is uncommented", () => {
    expect(rulesFor(repo(starterConfig()))).toEqual(rulesFor(repo()));
    const uncommented = starterConfig().replace(/^  # ([a-z-]+: .*)$/gm, "  $1");
    expect(rulesFor(repo(uncommented))).toEqual(rulesFor(repo()));
  });

  it("turns on every rule at the recommended severity when a team has no canola.yaml", () => {
    const rules = rulesFor(repo());
    expect(rules.find((rule) => rule.id === "title-verb")).toMatchObject({ severity: "error", fixable: true });
    expect(rules.find((rule) => rule.id === "stuck")).toMatchObject({ severity: "warn", fixable: false });
  });

  it("applies a team's severities and options over the config it extends", () => {
    const rules = rulesFor(repo("extends: recommended\nrules:\n  drift: off\n  work-in-progress: [error, { max: 3 }]\n"));
    expect(rules.some((rule) => rule.id === "drift")).toBe(false);
    expect(rules.find((rule) => rule.id === "work-in-progress")).toMatchObject({ severity: "error", options: { max: 3 } });
    expect(rules.find((rule) => rule.id === "work-in-progress")!.text).toMatch(/more than 3 of their issues/);
  });

  it("keeps a rule's options when a later setting gives only a severity", () => {
    const root = repo("extends: shared.yaml\nrules:\n  stuck: error\n");
    writeFileSync(join(root, "shared.yaml"), "extends: recommended\nrules:\n  stuck: [warn, { waiting: 5 }]\n");
    expect(rulesFor(root).find((rule) => rule.id === "stuck")).toMatchObject({ severity: "error", options: { waiting: 5, started: 5 } });
  });

  it("turns on only the rules a config names", () => {
    expect(rulesFor(repo("rules:\n  owner: error\n")).map((rule) => rule.id)).toEqual(["owner"]);
  });

  it("refuses a setting that names no rule", () => {
    expect(() => rulesFor(repo("rules:\n  no-such-rule: error\n"))).toThrow(/names no rule: no-such-rule/);
  });

  it("lists every rule file in docs/05-rules.md", () => {
    const docs = readFileSync(new URL("../docs/05-rules.md", import.meta.url), "utf8");
    const ids = readdirSync(new URL("../rules", import.meta.url)).map((file) => file.slice(0, -3));
    expect(ids.filter((id) => !docs.includes(`[\`${id}\`](../rules/${id}.md)`))).toEqual([]);
  });

  it("writes each enabled rule into the section skills end with", () => {
    const section = rulesSection(rulesFor(repo("rules:\n  title-verb: error\n  stuck: warn\n")));
    expect(section).toMatch(/### title-verb \(fix\)\n\n[\s\S]*- Decide: we declare a choice\./);
    expect(section).toMatch(/### stuck \(suggest\)\n\n[\s\S]*no change for 3 working days/);
  });
});

describe("problems", () => {
  const recommended = rulesFor(repo());

  it("finds nothing in an issue that follows every rule", () => {
    expect(problemsIn([issue({})], recommended, today)).toEqual([]);
  });

  it("lists each rule one issue breaks, with the rule's severity", () => {
    const problems = problemsIn([issue({ title: "[BUG] Login and signup crash.", assignee: null, workstreams: [] })], recommended, today);
    expect(problems.map((problem) => `${problem.rule} ${problem.severity}`)).toEqual([
      "one-outcome error",
      "owner error",
      "title-length error",
      "title-verb error",
      "workstream error",
    ]);
  });

  it("reports issues past due or due soon, whatever their status", () => {
    const problems = problemsIn(
      [
        issue({ identifier: "ENG-1", dueDate: "2027-01-01" }),
        issue({ identifier: "ENG-2", dueDate: "2027-01-06", state: "Todo", stateType: "unstarted" }),
        issue({ identifier: "ENG-3", dueDate: "2027-01-20" }),
      ],
      recommended,
      today,
    ).filter((problem) => problem.rule === "overdue");
    expect(problems.map((problem) => problem.subject)).toEqual(["ENG-1", "ENG-2"]);
  });

  it("reports a person with more started issues than the limit", () => {
    const started = ["ENG-1", "ENG-2", "ENG-3"].map((identifier) => issue({ identifier, state: "In Progress", stateType: "started" }));
    started.push(issue({ identifier: "ENG-4", state: "Waiting", stateType: "started" }));
    expect(problemsIn(started, recommended, today).filter((problem) => problem.rule === "work-in-progress")).toEqual([
      { subject: "Sam Lee", rule: "work-in-progress", severity: "warn", message: "has 3 issues started, over 2: ENG-1, ENG-2, ENG-3" },
    ]);
  });

  it("skips the Workstream rule on a team without the Workstream group", () => {
    expect(problemsIn([issue({ workstreams: [], teamHasWorkstreams: false })], recommended, today)).toEqual([]);
  });
});
