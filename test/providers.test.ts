import type { LinearClient } from "@linear/sdk";
import { describe, expect, it } from "vitest";
import { agentSkillProvider } from "../src/linear/providers.ts";

describe("agent skills", () => {
  it("sends the team when an existing skill is shared with one", async () => {
    const sent: unknown[] = [];
    const linear = {
      updateAgentSkill: async (_id: string, input: unknown) => {
        sent.push(input);
        return { agentSkill: Promise.resolve({ id: "s1", updatedAt: new Date(0) }) };
      },
    } as unknown as LinearClient;
    const skill = { kind: "AgentSkill", name: "remind", spec: { title: "Remind", body: "Ask.", team: "ENG" } };
    await agentSkillProvider(linear).update("s1", skill, (address) => (address === "Team/ENG" ? "team-eng" : "?"));
    expect(sent).toEqual([{ title: "Remind", body: "Ask.", teamId: "team-eng" }]);
  });
});
