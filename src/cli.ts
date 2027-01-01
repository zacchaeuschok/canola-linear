#!/usr/bin/env node
// canola import: adopt what already exists in Linear. plan: show what apply would change.
// apply: change Linear to match the repo, recording each change in canola.state.json.
// complete: record that a person took the steps plan listed for a resource the API cannot write.
// skills: write every skill for laptop sessions, which read .claude/skills.
// lint: list the problems the rules' checks find in open issues. Needs no configuration repo.
import { mkdirSync, writeFileSync } from "node:fs";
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
import { openIssuesIn } from "./linear/issues.ts";
import { resourcesIn, skillsIn } from "./manifests.ts";
import { problemsIn, rulesFor } from "./rules.ts";

function kindsFor(env: NodeJS.ProcessEnv): Kinds {
  if (!env.LINEAR_API_KEY) throw new Error("Set LINEAR_API_KEY to a personal API key (Settings → Security & access → Personal API keys)");
  const linear = new LinearClient({ apiKey: env.LINEAR_API_KEY });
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
  if (!process.env.LINEAR_API_KEY) throw new Error("Set LINEAR_API_KEY to a personal API key (Settings → Security & access → Personal API keys)");
  const issues = await openIssuesIn(new LinearClient({ apiKey: process.env.LINEAR_API_KEY }));
  const problems = problemsIn(issues, rulesFor(paths().root), new Date());
  for (const problem of problems) console.log(`${problem.subject.padEnd(18)} ${problem.severity.padEnd(6)} ${problem.message}  ${problem.rule}`);
  const errors = problems.filter((problem) => problem.severity === "error").length;
  console.log(`\n${problems.length} problems (${errors} errors, ${problems.length - errors} warnings) in ${issues.length} open issues`);
  if (errors) process.exitCode = 1;
});

program
  .command("skills [folder]")
  .description("Write every skill, with the protocol and the workspace guidance, for laptop sessions")
  .action((folder = join(paths().root, ".claude", "skills")) => {
    const { root } = paths();
    // Linear gives its agent the workspace guidance; a laptop session reads it from the skill.
    const guidance = resourcesIn(root)
      .filter((resource) => resource.kind === "WorkspaceGuidance")
      .map((resource) => String(resource.spec.text).trim());
    for (const skill of skillsIn(root)) {
      mkdirSync(join(folder, skill.name), { recursive: true });
      const text = guidance.length ? `${skill.text}\n## Workspace guidance\n\n${guidance.join("\n\n")}\n` : skill.text;
      writeFileSync(join(folder, skill.name, "SKILL.md"), text);
      console.log(`  wrote ${join(folder, skill.name, "SKILL.md")}`);
    }
  });

program.parseAsync().catch((error) => {
  console.error(`canola: ${error.message}`);
  process.exit(1);
});
