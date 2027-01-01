// canola lint: checks every admitted open issue against the rules a program can check without
// judgement, and lists each problem. It reads Linear and changes nothing. The skills fix what it
// finds; lint only shows a team where its workspace breaks the protocol.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { LinearClient } from "@linear/sdk";

export type Issue = {
  identifier: string;
  title: string;
  assignee: string | null;
  // Names of the issue's labels in the Workstream group, and whether its team has that group.
  workstreams: string[];
  teamHasWorkstreams: boolean;
};

export type Problem = { issue: string; rule: "title" | "workstream" | "assignee"; message: string };

// The title rule as the protocol states it: the six verbs and the longest title allowed.
export type Titles = { verbs: string[]; longest: number };

export function titlesIn(protocol: string): Titles {
  const rule = protocol.slice(protocol.indexOf("Titles."));
  const longest = rule.match(/At most (\d+) characters/);
  const verbs = [...rule.matchAll(/^\s+- (\w+):/gm)].map((match) => match[1]);
  if (!longest || !verbs.length) throw new Error("the protocol's Titles rule has no verbs or no length");
  return { verbs, longest: Number(longest[1]) };
}

export const protocolTitles = (): Titles =>
  titlesIn(readFileSync(fileURLToPath(new URL("../skills/protocol.md", import.meta.url)), "utf8"));

export function problemsIn(issues: Issue[], titles: Titles): Problem[] {
  return issues.flatMap((issue): Problem[] => {
    const found: Problem[] = [];
    const title = (message: string) => found.push({ issue: issue.identifier, rule: "title", message });
    const verb = issue.title.split(" ")[0];
    if (!titles.verbs.includes(verb)) title(`starts with "${verb}", not one of ${titles.verbs.join(", ")}`);
    if (issue.title.length > titles.longest) title(`is ${issue.title.length} characters, over ${titles.longest}`);
    if (/\band\b/i.test(issue.title)) title(`contains "and": split it into one outcome per issue`);
    if (/^\[|\.$/.test(issue.title)) title("has a prefix or a full stop");
    if (issue.teamHasWorkstreams && issue.workstreams.length !== 1)
      found.push({ issue: issue.identifier, rule: "workstream", message: issue.workstreams.length ? `has ${issue.workstreams.length} Workstream labels: ${issue.workstreams.join(", ")}` : "has no Workstream label" });
    if (!issue.assignee) found.push({ issue: issue.identifier, rule: "assignee", message: "has no assignee" });
    return found;
  });
}

const query = `query($after: String) {
  issues(first: 100, after: $after, filter: { state: { type: { nin: ["triage", "completed", "canceled"] } } }) {
    pageInfo { hasNextPage endCursor }
    nodes {
      identifier title assignee { name }
      labels { nodes { name parent { name } } }
      team { labels(filter: { name: { eq: "Workstream" } }) { nodes { isGroup } } }
    }
  }
}`;

type Page = {
  issues: {
    pageInfo: { hasNextPage: boolean; endCursor: string };
    nodes: {
      identifier: string;
      title: string;
      assignee: { name: string } | null;
      labels: { nodes: { name: string; parent: { name: string } | null }[] };
      team: { labels: { nodes: { isGroup: boolean }[] } };
    }[];
  };
};

/** Every open issue that has left Triage, read in one query per hundred issues. */
export async function openIssuesIn(linear: LinearClient): Promise<Issue[]> {
  const issues: Issue[] = [];
  let after: string | null = null;
  do {
    const page: Page = (await linear.client.rawRequest<Page, { after: string | null }>(query, { after })).data!;
    for (const node of page.issues.nodes)
      issues.push({
        identifier: node.identifier,
        title: node.title,
        assignee: node.assignee?.name ?? null,
        workstreams: node.labels.nodes.filter((label) => label.parent?.name === "Workstream").map((label) => label.name),
        teamHasWorkstreams: node.team.labels.nodes.some((label) => label.isGroup),
      });
    after = page.issues.pageInfo.hasNextPage ? page.issues.pageInfo.endCursor : null;
  } while (after);
  return issues;
}
