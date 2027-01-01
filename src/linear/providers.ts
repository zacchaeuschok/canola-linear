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

// Settings on an entity canola never creates. Such entities change for many reasons, so their
// version is the hash of the settings canola manages, not their update time.
function settingsVersion(entity: object, resource: Resource): string {
  const values = entity as Record<string, unknown>;
  return createHash("sha256").update(JSON.stringify(Object.keys(resource.spec).sort().map((key) => [key, values[key] ?? null]))).digest("hex").slice(0, 16);
}

export function teamProvider(linear: LinearClient): Provider {
  return {
    kind: "Team",
    references: () => [],
    faults: (resource) => unknownFields(linear, resource.spec, "TeamUpdateInput"),
    async find(resource) {
      const teams = await linear.teams({ filter: { key: { eq: resource.name } } });
      const team = teams.nodes[0];
      return team ? { id: team.id, version: settingsVersion(team, resource) } : null;
    },
    async read(id, resource) {
      const team = await linear.team(id).catch(() => null);
      return team ? { id: team.id, version: settingsVersion(team, resource) } : null;
    },
    async create(resource) {
      const payload = await linear.createTeam({ ...resource.spec, key: resource.name } as never);
      return (await this.read((await payload.team)!.id, resource))!;
    },
    async update(id, resource) {
      await linear.updateTeam(id, resource.spec);
      return (await this.read(id, resource))!;
    },
  };
}

// The workspace's own settings, such as Pulse summaries and project update reminders.
export function organizationProvider(linear: LinearClient): Provider {
  const current = async (resource: Resource) => {
    const organization = await linear.organization;
    return { id: organization.id, version: settingsVersion(organization, resource) };
  };
  return {
    kind: "Organization",
    references: () => [],
    faults: (resource) => unknownFields(linear, resource.spec, "OrganizationUpdateInput"),
    find: current,
    read: (_id, resource) => current(resource),
    async create() {
      throw new Error("canola does not create workspaces; run import");
    },
    async update(_id, resource) {
      await linear.updateOrganization(resource.spec);
      return current(resource);
    },
  };
}

export function issueLabelProvider(linear: LinearClient): Provider {
  return {
    kind: "IssueLabel",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, inputOf(resource, ids), "IssueLabelCreateInput"),
    async find(resource, ids) {
      // Found by team and name alone, so import can adopt a label whose parent does not exist yet.
      const teamId = resource.spec.team ? ids(`Team/${resource.spec.team}`) : undefined;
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
    // AgentSkillUpdateInput takes teamId, so a change of team moves the skill; a label's team cannot change.
    async update(id, resource, ids) {
      const payload = await linear.updateAgentSkill(id, inputOf(resource, ids) as never);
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

// A saved, shared filter over issues or projects, found by name and team. filterData filters
// issues and projectFilterData filters projects, in the shape of Linear's IssueFilter and
// ProjectFilter. preferences holds the view's display options, such as issueGrouping and
// viewOrdering, saved as the workspace's default; a person's own display options override it.
// Editing them in Linear does not change the view's version, so plan cannot see that drift.
export function customViewProvider(linear: LinearClient): Provider {
  const viewInput = (resource: Resource, ids: Ids) => {
    const { preferences, ...input } = inputOf(resource, ids);
    return input;
  };
  const savePreferences = async (id: string, resource: Resource) => {
    const preferences = resource.spec.preferences as Record<string, unknown> | undefined;
    if (!preferences) return;
    const { data } = await linear.client.rawRequest<{ customView: { organizationViewPreferences: { id: string } | null } }, { id: string }>(
      `query ($id: String!) { customView(id: $id) { organizationViewPreferences { id } } }`,
      { id },
    );
    const saved = data?.customView.organizationViewPreferences;
    if (saved) await linear.updateViewPreferences(saved.id, { preferences });
    else await linear.createViewPreferences({ type: "organization" as never, viewType: "customView" as never, customViewId: id, preferences });
  };
  return {
    kind: "CustomView",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, viewInput(resource, ids), "CustomViewCreateInput"),
    async find(resource, ids) {
      const { teamId } = inputOf(resource, ids) as { teamId?: string };
      const team = teamId ? { id: { eq: teamId } } : { null: true };
      const views = await linear.customViews({ filter: { name: { eq: String(resource.spec.name) }, team } as never });
      return live(views.nodes[0]);
    },
    read: async (id) => live(await linear.customView(id).catch(() => null)),
    async create(resource, ids) {
      const view = (await (await linear.createCustomView(viewInput(resource, ids) as never)).customView)!;
      await savePreferences(view.id, resource);
      return live(await linear.customView(view.id))!;
    },
    async update(id, resource, ids) {
      await savePreferences(id, resource);
      // The version comes from the mutation's own response: a read straight after it can return the older view.
      const { data } = await linear.client.rawRequest<
        { customViewUpdate: { customView: { id: string; updatedAt: string } } },
        { id: string; input: Record<string, unknown> }
      >(
        `mutation ($id: String!, $input: CustomViewUpdateInput!) { customViewUpdate(id: $id, input: $input) { customView { id updatedAt } } }`,
        { id, input: viewInput(resource, ids) },
      );
      const view = data!.customViewUpdate.customView;
      return { id: view.id, version: view.updatedAt };
    },
  };
}

// Which status a pull request event moves a team's issues to. `state` names one of the team's
// statuses. Only the team's default rule for each event is managed, not branch-specific ones.
export function gitAutomationStateProvider(linear: LinearClient): Provider {
  const team = async (resource: Resource) => (await linear.teams({ filter: { key: { eq: String(resource.spec.team) } } })).nodes[0];
  const rules = async (resource: Resource) => (await (await team(resource))?.gitAutomationStates({ first: 50 }))?.nodes ?? [];
  const inputFor = async (resource: Resource, ids: Ids): Promise<Record<string, unknown>> => {
    const { state, ...rest } = inputOf(resource, ids);
    const states = (await (await team(resource))!.states({ filter: { name: { eq: String(state) } } })).nodes;
    if (!states[0]) throw new Error(`team ${resource.spec.team} has no status named ${state}`);
    return { ...rest, stateId: states[0].id };
  };
  return {
    kind: "GitAutomationState",
    references: referencesOf,
    async faults(resource, ids) {
      const { state, ...rest } = inputOf(resource, ids);
      return unknownFields(linear, { ...rest, stateId: state }, "GitAutomationStateCreateInput");
    },
    find: async (resource) => live((await rules(resource)).find((rule) => rule.event === resource.spec.event && !rule.targetBranch)),
    read: async (id, resource) => live((await rules(resource)).find((rule) => rule.id === id)),
    async create(resource, ids) {
      const payload = await linear.createGitAutomationState((await inputFor(resource, ids)) as never);
      return live(await payload.gitAutomationState)!;
    },
    async update(id, resource, ids) {
      const { teamId, ...input } = await inputFor(resource, ids);
      const payload = await linear.updateGitAutomationState(id, input as never);
      return live(await payload.gitAutomationState)!;
    },
  };
}

// A status in a team's workflow, found by team and name.
export function workflowStateProvider(linear: LinearClient): Provider {
  return {
    kind: "WorkflowState",
    references: referencesOf,
    faults: (resource, ids) => unknownFields(linear, inputOf(resource, ids), "WorkflowStateCreateInput"),
    async find(resource, ids) {
      const { teamId } = inputOf(resource, ids) as { teamId: string };
      const states = await linear.workflowStates({ filter: { team: { id: { eq: teamId } }, name: { eq: String(resource.spec.name) } } });
      return live(states.nodes[0]);
    },
    read: async (id) => live(await linear.workflowState(id).catch(() => null)),
    async create(resource, ids) {
      const payload = await linear.createWorkflowState(inputOf(resource, ids) as never);
      return live(await payload.workflowState)!;
    },
    async update(id, resource, ids) {
      const { teamId, type, ...input } = inputOf(resource, ids);
      const payload = await linear.updateWorkflowState(id, input as never);
      return live(await payload.workflowState)!;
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
      kind: "Setting",
      steps: (resource) => [`In Linear, open ${resource.spec.where}.`, `Set it to ${resource.spec.value}.`, done(resource)].join("\n"),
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
