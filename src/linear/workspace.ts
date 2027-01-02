// Reads what init and lint need from Linear: who the key belongs to, each team's Workstream group,
// and the open issues. Linear closes an issue as completed, canceled or duplicate.
import type { LinearClient } from "@linear/sdk";
import type { Issue } from "../rules.ts";

const workspaceQuery = `query {
  viewer { name }
  organization { name }
  teams { nodes { key labels(filter: { name: { eq: "Workstream" } }) { nodes { isGroup } } } }
}`;

type Workspace = { person: string; organization: string; teams: { key: string; hasWorkstreams: boolean }[] };

/** Who the API key acts as, in which workspace, and whether each team has a Workstream label group. */
export async function workspaceIn(linear: LinearClient): Promise<Workspace> {
  const data = (
    await linear.client.rawRequest<
      { viewer: { name: string }; organization: { name: string }; teams: { nodes: { key: string; labels: { nodes: { isGroup: boolean }[] } }[] } },
      Record<string, never>
    >(workspaceQuery, {})
  ).data!;
  return {
    person: data.viewer.name,
    organization: data.organization.name,
    teams: data.teams.nodes.map((team) => ({ key: team.key, hasWorkstreams: team.labels.nodes.some((label) => label.isGroup) })),
  };
}

const query = `query($after: String) {
  issues(first: 100, after: $after, filter: { state: { type: { nin: ["triage", "completed", "canceled", "duplicate"] } } }) {
    pageInfo { hasNextPage endCursor }
    nodes {
      identifier title dueDate assignee { name } state { name type }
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
      dueDate: string | null;
      assignee: { name: string } | null;
      state: { name: string; type: string };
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
        state: node.state.name,
        stateType: node.state.type,
        dueDate: node.dueDate,
        workstreams: node.labels.nodes.filter((label) => label.parent?.name === "Workstream").map((label) => label.name),
        teamHasWorkstreams: node.team.labels.nodes.some((label) => label.isGroup),
      });
    after = page.issues.pageInfo.hasNextPage ? page.issues.pageInfo.endCursor : null;
  } while (after);
  return issues;
}
