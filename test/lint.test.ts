import { describe, expect, it } from "vitest";
import { problemsIn, protocolTitles, titlesIn, type Issue } from "../src/lint.ts";

const issue = (fields: Partial<Issue>): Issue => ({
  identifier: "ENG-1",
  title: "Fix the login crash",
  assignee: "Sam Lee",
  workstreams: ["Bug"],
  teamHasWorkstreams: true,
  ...fields,
});

describe("lint", () => {
  it("reads the six verbs and the length from the protocol's Titles rule", () => {
    expect(protocolTitles()).toEqual({ verbs: ["Decide", "Ship", "Fix", "Secure", "Submit", "Meet"], longest: 60 });
  });

  it("refuses a protocol whose Titles rule lost its verbs", () => {
    expect(() => titlesIn("7. Titles. At most 60 characters.")).toThrow(/no verbs/);
  });

  it("finds nothing wrong with an issue that follows every rule", () => {
    expect(problemsIn([issue({})], protocolTitles())).toEqual([]);
  });

  it("lists each broken rule of one issue", () => {
    const problems = problemsIn([issue({ title: "[BUG] Login and signup crash.", assignee: null, workstreams: [] })], protocolTitles());
    expect(problems.map((problem) => problem.rule)).toEqual(["title", "title", "title", "workstream", "assignee"]);
  });

  it("skips the Workstream rule on a team without the Workstream group", () => {
    expect(problemsIn([issue({ workstreams: [], teamHasWorkstreams: false })], protocolTitles())).toEqual([]);
  });
});
