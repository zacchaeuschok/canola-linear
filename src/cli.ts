#!/usr/bin/env node
// canola import: adopt what already exists in Linear. plan: show what apply would change.
// apply: change Linear to match the repo, recording each change in canola.state.json.
import { join } from "node:path";
import { LinearClient } from "@linear/sdk";
import { Command } from "commander";
import { adopt, apply, faultsIn, planFor, type Action, type Kinds } from "./engine/plan.ts";
import { stateAt } from "./engine/state.ts";
import { agentSkillProvider, issueLabelProvider, manualKinds, teamProvider, templateProvider } from "./linear/providers.ts";
import { resourcesIn } from "./manifests.ts";

function kindsFor(env: NodeJS.ProcessEnv): Kinds {
  if (!env.LINEAR_API_KEY) throw new Error("Set LINEAR_API_KEY to a personal API key (Settings → Security & access → Personal API keys)");
  const linear = new LinearClient({ apiKey: env.LINEAR_API_KEY });
  return {
    providers: [teamProvider(linear), issueLabelProvider(linear), agentSkillProvider(linear), templateProvider(linear)],
    manual: manualKinds,
  };
}

// One line per action. A manual step shows only its first line here; apply prints it in full.
function lineOf(action: Action): string {
  const mark = { create: "+", update: "~", none: " ", manual: "!" }[action.verb];
  const note = action.note.split("\n")[0].replace(/:$/, "");
  return `${mark} ${action.address}${note ? `  (${note})` : ""}`;
}

const program = new Command("canola").option("--root <path>", "folder holding linear/ and .agents/skills", process.cwd());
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
  if (faults.length) {
    console.log(`\nFaults:\n${faults.map((fault) => `  ${fault}`).join("\n")}`);
    process.exitCode = 1;
  }
});

program.command("apply").description("Change Linear to match the repo").action(async () => {
  const { kinds, state, statePath, actions, faults } = await planned();
  if (faults.length) throw new Error(`fix these first:\n${faults.join("\n")}`);
  await apply(actions, kinds, state, statePath, (action) => console.log(lineOf(action)));
  const manual = actions.filter((action) => action.verb === "manual");
  if (manual.length) console.log(`\nSet by hand:\n${manual.map((action) => `\n${action.address}: ${action.note}`).join("\n")}`);
});

program.parseAsync().catch((error) => {
  console.error(`canola: ${error.message}`);
  process.exit(1);
});
