#!/usr/bin/env node
// canola init: set Canola up in a folder, check the Linear key and show what to run next. It writes
// only what is missing, so running it again reports where setup stands.
// import: adopt what already exists in Linear. plan: show what apply would change.
// apply: change Linear to match the repo, recording each change in canola.state.json.
// complete: record that a person took the steps plan listed for a resource the API cannot write.
// skills: write every skill for laptop sessions, which read .claude/skills.
// plugin: write the skills as a plugin for Claude Code, Codex and any host that reads Agent Plugins.
// lint: list the problems the rules' checks find in open issues. Needs no configuration repo.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LinearClient } from "@linear/sdk";
import { Command } from "commander";
import { adopt, apply, complete, faultsIn, planFor, type Action, type Kinds } from "./engine/plan.ts";
import { stateAt } from "./engine/state.ts";
import {
  agentSkillProvider,
  customViewProvider,
  emailIntakeAddressProvider,
  gitAutomationStateProvider,
  issueLabelProvider,
  manualKinds,
  organizationProvider,
  teamProvider,
  templateProvider,
  workflowStateProvider,
} from "./linear/providers.ts";
import { openIssuesIn, workspaceIn } from "./linear/workspace.ts";
import { resourcesIn, skillsIn, tracker } from "./manifests.ts";
import { problemsIn, rulesFor, starterConfig } from "./rules.ts";

function linearFor(env: NodeJS.ProcessEnv): LinearClient {
  if (!env.LINEAR_API_KEY)
    throw new Error(
      "LINEAR_API_KEY is not set.\n  Create a personal API key in Linear: Settings → Security & access → Personal API keys.\n  Then run: export LINEAR_API_KEY=lin_api_…",
    );
  return new LinearClient({ apiKey: env.LINEAR_API_KEY });
}

function kindsFor(env: NodeJS.ProcessEnv): Kinds {
  const linear = linearFor(env);
  return {
    providers: [
      organizationProvider(linear),
      teamProvider(linear),
      issueLabelProvider(linear),
      agentSkillProvider(linear),
      templateProvider(linear),
      emailIntakeAddressProvider(linear),
      gitAutomationStateProvider(linear),
      workflowStateProvider(linear),
      customViewProvider(linear),
    ],
    manual: manualKinds(linear),
  };
}

function lineOf(action: Action): string {
  const mark = { create: "+", update: "~", none: " ", manual: "!" }[action.verb];
  return `${mark} ${action.address}${action.note ? `  (${action.note})` : ""}`;
}

function stepsIn(actions: Action[]): string {
  const manual = actions.filter((action) => action.verb === "manual");
  return manual.length ? `\nSet by hand:\n${manual.map((action) => `\n${action.address}\n${action.steps}`).join("\n")}` : "";
}

const program = new Command("canola").option("--root <path>", "folder holding canola.yaml, linear/ and .agents/skills", process.cwd());
const paths = () => ({ root: program.opts().root as string, state: join(program.opts().root, "canola.state.json") });

program.command("import").description("Adopt resources that already exist in Linear").action(async () => {
  const { root, state: statePath } = paths();
  const adopted = await adopt(resourcesIn(root), kindsFor(process.env), stateAt(statePath), statePath);
  console.log(adopted.length ? adopted.map((address) => `  adopted ${address}`).join("\n") : "  nothing to adopt");
});

async function planned() {
  const { root, state: statePath } = paths();
  const kinds = kindsFor(process.env);
  const state = stateAt(statePath);
  const actions = await planFor(resourcesIn(root), kinds, state);
  const faults = await faultsIn(actions, kinds, state);
  return { kinds, state, statePath, actions, faults };
}

program.command("plan").description("Show what apply would change").action(async () => {
  const { actions, faults } = await planned();
  console.log(actions.filter((action) => action.verb !== "none").map(lineOf).join("\n") || "  Linear matches the repo.");
  if (stepsIn(actions)) console.log(stepsIn(actions));
  if (faults.length) {
    console.log(`\nFaults:\n${faults.map((fault) => `  ${fault}`).join("\n")}`);
    process.exitCode = 1;
  }
});

program.command("apply").description("Change Linear to match the repo").action(async () => {
  const { kinds, state, statePath, actions, faults } = await planned();
  if (faults.length) throw new Error(`fix these first:\n${faults.join("\n")}`);
  await apply(actions, kinds, state, statePath, (action) => console.log(lineOf(action)));
  if (stepsIn(actions)) console.log(stepsIn(actions));
});

program
  .command("complete <address>")
  .description("Record that the steps plan listed for a resource were taken in Linear")
  .action(async (address: string) => {
    const { root, state: statePath } = paths();
    await complete(address, resourcesIn(root), kindsFor(process.env), stateAt(statePath), statePath);
    console.log(`  completed ${address}`);
  });

program.command("lint").description("List the problems the rules' checks find in open issues").action(async () => {
  const issues = await openIssuesIn(linearFor(process.env));
  const problems = problemsIn(issues, rulesFor(paths().root), new Date());
  for (const problem of problems) console.log(`${problem.subject.padEnd(18)} ${problem.severity.padEnd(6)} ${problem.message}  ${problem.rule}`);
  const errors = problems.filter((problem) => problem.severity === "error").length;
  console.log(`\n${problems.length} problems (${errors} errors, ${problems.length - errors} warnings) in ${issues.length} open issues`);
  if (errors) process.exitCode = 1;
});

// Writes every skill to folder/<name>/SKILL.md and returns the paths written. Linear gives its agent
// the workspace guidance; a laptop session reads it from the skill.
function writeSkills(root: string, folder: string): string[] {
  const guidance = resourcesIn(root)
    .filter((resource) => resource.kind === "WorkspaceGuidance")
    .map((resource) => String(resource.spec.text).trim());
  return skillsIn(root).map((skill) => {
    mkdirSync(join(folder, skill.name), { recursive: true });
    const text = guidance.length ? `${skill.text}\n## Workspace guidance\n\n${guidance.join("\n\n")}\n` : skill.text;
    writeFileSync(join(folder, skill.name, "SKILL.md"), text);
    return join(folder, skill.name, "SKILL.md");
  });
}

program
  .command("skills [folder]")
  .description("Write every skill, with the protocol and the workspace guidance, for laptop sessions")
  .action((folder = join(paths().root, ".claude", "skills")) => {
    for (const path of writeSkills(paths().root, folder)) console.log(`  wrote ${path}`);
  });

program
  .command("plugin [folder]")
  .description("Write the skills as a plugin, with the Linear MCP server, for Claude Code, Codex and Agent Plugins hosts")
  .action((folder = join(paths().root, "plugin")) => {
    const canola = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    const about = { name: "canola", version: canola.version, description: canola.description, author: { name: "zacchaeuschok" } };
    const write = (path: string, value: unknown) => {
      mkdirSync(join(folder, path, ".."), { recursive: true });
      writeFileSync(join(folder, path), `${JSON.stringify(value, null, 2)}\n`);
    };
    // Agent Plugins is the portable format. Claude Code reads .claude-plugin/ and .mcp.json.
    write("plugin.json", { $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json", ...about });
    write("mcp.json", { $schema: "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json", mcpServers: { linear: { type: "streamable-http", url: tracker.mcp } } });
    write(".claude-plugin/plugin.json", about);
    write(".mcp.json", { mcpServers: { linear: { type: "http", url: tracker.mcp } } });
    rmSync(join(folder, "skills"), { recursive: true, force: true });
    console.log(`  wrote the canola plugin with ${writeSkills(paths().root, join(folder, "skills")).length} skills to ${folder}`);
  });

program.command("init").description("Set Canola up in this folder, check the Linear key and show what to run next").action(async () => {
  const { root } = paths();
  const linear = linearFor(process.env);
  const workspace = await workspaceIn(linear).catch((error: Error) => {
    throw new Error(`Linear refused LINEAR_API_KEY: ${error.message}`);
  });
  console.log(`✓ Signed in to ${workspace.organization} as ${workspace.person}`);

  if (existsSync(join(root, "canola.yaml"))) console.log("✓ Kept your canola.yaml");
  else {
    writeFileSync(join(root, "canola.yaml"), starterConfig());
    console.log("✓ Wrote canola.yaml, listing every rule and its options");
  }
  console.log(`✓ Wrote ${writeSkills(root, join(root, ".claude", "skills")).length} skills to .claude/skills`);

  const rules = rulesFor(root);
  const issues = await openIssuesIn(linear);
  const problems = problemsIn(issues, rules, new Date());
  console.log(`✓ Found ${problems.length} problems in ${issues.length} open issues`);

  for (const team of workspace.teams.filter((team) => !team.hasWorkstreams))
    console.log(
      `\n! ${team.key} has no Workstream labels. Reconcile declines every issue that fits no Workstream, so it would cancel all of ${team.key}'s Triage.\n  Add them before you run Reconcile: https://github.com/zacchaeuschok/canola-linear/blob/main/docs/03-configure.md#admission-workstream-labels`,
    );

  const canola = existsSync(join(root, "node_modules", "canola")) ? "npx canola" : "npx github:zacchaeuschok/canola-linear";
  const fixable = problems.find((problem) => /^[A-Z]+-\d+$/.test(problem.subject) && rules.find((rule) => rule.id === problem.rule)?.fixable);
  console.log(`\nNext:\n  ${canola} lint`);
  if (fixable) console.log(`  claude "Use the reconcile skill on ${fixable.subject}"`);
});

program.parseAsync().catch((error) => {
  console.error(`canola: ${error.message}`);
  process.exit(1);
});
