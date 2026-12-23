// Providers for the Linear types canola manages. Each spec holds the type's own input fields, plus
// `team` and `parent`, which name other resources and become teamId and parentId when applied.
// Every call goes through @linear/sdk, which Linear generates from its GraphQL schema.
import { createHash } from "node:crypto";
import type { LinearClient } from "@linear/sdk";
import type { Ids, Live, ManualKind, Provider, Resource } from "../engine/resource.ts";
import { unknownFields } from "./schema.ts";

// Replaces the references in a spec with the ids Linear expects.
function inputOf(resource: Resource, ids: Ids): Record<string, unknown> {
  const { team, parent, ...rest } = resource.spec;
  return {
    ...rest,
    ...(team ? { teamId: ids(`Team/${team}`) } : {}),
    ...(parent ? { parentId: ids(`${resource.kind}/${parent}`) } : {}),
  };
}

function referencesOf(resource: Resource): string[] {
  const { team, parent } = resource.spec;
  return [...(team ? [`Team/${team}`] : []), ...(parent ? [`${resource.kind}/${parent}`] : [])];
}

const live = (entity: { id: string; updatedAt: Date } | undefined | null): Live | null =>
  entity ? { id: entity.id, version: entity.updatedAt.toISOString() } : null;

// A team is never created by canola. Its spec holds team settings. Teams change for many reasons,
// so its version is the hash of the settings canola manages, not its update time.
export function teamProvider(linear: LinearClient): Provider {
  const version = (team: Record<string, unknown>, resource: Resource) =>
    createHash("sha256").update(JSON.stringify(Object.keys(resource.spec).sort().map((key) => [key, team[key] ?? null]))).digest("hex").slice(0, 16);
  return {
    kind: "Team",
    references: () => [],
    faults: (resource) => unknownFields(linear, resource.spec, "TeamUpdateInput"),
    async find(resource) {
      const teams = await linear.teams({ filter: { key: { eq: resource.name } } });
      const team = teams.nodes[0];
      return team ? { id: team.id, version: version(team as unknown as Record<string, unknown>, resource) } : null;
    },
    async read(id, resource) {
      const team = await linear.team(id).catch(() => null);
      return team ? { id: team.id, version: version(team as unknown as Record<string, unknown>, resource) } : null;
    },
    async create(resource) {
      throw new Error(`canola does not create teams; create ${resource.name} in Linear and run import`);
    },
    async update(id, resource) {
      await linear.updateTeam(id, resource.spec);
      return (await this.read(id, resource))!;
    },
  };
}

export function issueLabelProvider(linear: LinearClient): Provider {
  return {
    kind: "IssueLabel",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, inputOf(resource, ids), "IssueLabelCreateInput"),
    async find(resource, ids) {
      const { teamId } = inputOf(resource, ids) as { teamId?: string };
      const labels = await linear.issueLabels({ filter: { name: { eq: String(resource.spec.name) }, ...(teamId ? { team: { id: { eq: teamId } } } : {}) } });
      return live(labels.nodes[0]);
    },
    read: async (id) => live(await linear.issueLabel(id).catch(() => null)),
    async create(resource, ids) {
      const payload = await linear.createIssueLabel(inputOf(resource, ids) as never);
      return live(await payload.issueLabel)!;
    },
    async update(id, resource, ids) {
      const { teamId, ...input } = inputOf(resource, ids);
      const payload = await linear.updateIssueLabel(id, input as never);
      return live(await payload.issueLabel)!;
    },
  };
}

export function agentSkillProvider(linear: LinearClient): Provider {
  return {
    kind: "AgentSkill",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, inputOf(resource, ids), "AgentSkillCreateInput"),
    async find(resource, ids) {
      const { teamId } = inputOf(resource, ids) as { teamId?: string };
      const skills = await linear.agentSkills();
      return live(skills.nodes.find((skill) => skill.title === resource.spec.title && (!teamId || skill.teamId === teamId)));
    },
    read: async (id) => live(await linear.agentSkill(id).catch(() => null)),
    async create(resource, ids) {
      const payload = await linear.createAgentSkill(inputOf(resource, ids) as never);
      return live(await payload.agentSkill)!;
    },
    async update(id, resource, ids) {
      const { teamId, ...input } = inputOf(resource, ids);
      const payload = await linear.updateAgentSkill(id, input as never);
      return live(await payload.agentSkill)!;
    },
  };
}

export function templateProvider(linear: LinearClient): Provider {
  return {
    kind: "Template",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, inputOf(resource, ids), "TemplateCreateInput"),
    async find(resource, ids) {
      const { teamId } = inputOf(resource, ids) as { teamId?: string };
      const templates = await linear.templates;
      const found = templates.find((template) => template.name === resource.spec.name && template.type === resource.spec.type && (!teamId || template.teamId === teamId));
      return live(found);
    },
    read: async (id) => live(await linear.template(id).catch(() => null)),
    async create(resource, ids) {
      const payload = await linear.createTemplate(inputOf(resource, ids) as never);
      return live(await payload.template)!;
    },
    async update(id, resource, ids) {
      const { teamId, type, ...input } = inputOf(resource, ids);
      const payload = await linear.updateTemplate(id, input as never);
      return live(await payload.template)!;
    },
  };
}

// A team's email intake address. Linear generates the address itself; a team has at most one
// address of each type, so team and type find it.
export function emailIntakeAddressProvider(linear: LinearClient): Provider {
  return {
    kind: "EmailIntakeAddress",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, inputOf(resource, ids), "EmailIntakeAddressCreateInput"),
    async find(resource, ids) {
      const { teamId } = inputOf(resource, ids) as { teamId?: string };
      const addresses = await linear.emailIntakeAddresses({ first: 100 });
      return live(addresses.nodes.find((address) => address.teamId === teamId && address.type === (resource.spec.type ?? "team")));
    },
    read: async (id) => live(await linear.emailIntakeAddress(id).catch(() => null)),
    async create(resource, ids) {
      const payload = await linear.createEmailIntakeAddress(inputOf(resource, ids) as never);
      return live(await payload.emailIntakeAddress)!;
    },
    async update(id, resource, ids) {
      const { type, ...input } = inputOf(resource, ids);
      const payload = await linear.updateEmailIntakeAddress(id, input as never);
      return live(await payload.emailIntakeAddress)!;
    },
  };
}

// Linear's API cannot set workspace guidance or create Automations. It can read a team's
// Automations, which Linear's schema calls loops, so canola checks those by name.
export function manualKinds(linear: LinearClient): ManualKind[] {
  const done = (resource: Resource) => `Then run: canola complete ${resource.kind}/${resource.name}`;
  return [
    {
      kind: "WorkspaceGuidance",
      steps: (resource) =>
        [
          "In Linear, open Settings → AI & agents → Linear Agent → Workspace guidance.",
          "Replace the text with:",
          "",
          String(resource.spec.text).trim(),
          "",
          done(resource),
        ].join("\n"),
    },
    {
      kind: "Automation",
      steps: (resource) =>
        [
          `In Linear, open the ${resource.spec.team} team's settings → Automations → New automation.`,
          `Name: ${resource.spec.name}`,
          `Trigger: ${resource.spec.trigger}`,
          `Instructions: ${resource.spec.instructions}`,
          done(resource),
        ].join("\n"),
      async find(resource) {
        const teams = await linear.teams({ filter: { key: { eq: String(resource.spec.team) } } });
        const loops = (await teams.nodes[0]?.loops({ first: 100 }))?.nodes ?? [];
        return live(loops.find((loop) => loop.name === resource.spec.name));
      },
    },
  ];
}
