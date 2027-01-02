import type { LinearClient } from "@linear/sdk";
import { describe, expect, it } from "vitest";
import { openIssuesIn } from "../src/linear/workspace.ts";

describe("open issues", () => {
  it("asks Linear only for issues not closed as completed, canceled or duplicate, and out of Triage", async () => {
    const queries: string[] = [];
    const linear = {
      client: {
        rawRequest: async (query: string) => {
          queries.push(query);
          return { data: { issues: { pageInfo: { hasNextPage: false, endCursor: "" }, nodes: [] } } };
        },
      },
    } as unknown as LinearClient;
    await openIssuesIn(linear);
    expect(queries[0]).toMatch(/nin: \["triage", "completed", "canceled", "duplicate"\]/);
  });
});
