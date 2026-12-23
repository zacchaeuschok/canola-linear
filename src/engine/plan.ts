// A plan compares what the repo declares, what was last applied, and what exists now. It writes
// nothing. Apply runs a plan's actions in order and records each one in the state.
import { addressOf, type Address, type Ids, type ManualKind, type Provider, type Resource } from "./resource.ts";
import { hashOf, save, type State } from "./state.ts";

export type Action = {
  address: Address;
  resource: Resource;
  // create: not in Linear yet. update: the repo changed, or someone changed it in Linear (drift).
  // manual: a person must take steps, then run complete.
  verb: "create" | "update" | "none" | "manual";
  drift: boolean;
  note: string;
  steps: string;
};

export type Kinds = { providers: Provider[]; manual: ManualKind[] };

// Resources ordered so each comes after the resources it points at.
export function ordered(resources: Resource[], kinds: Kinds): Resource[] {
  const byAddress = new Map(resources.map((resource) => [addressOf(resource), resource]));
  const done = new Set<Address>();
  const visiting = new Set<Address>();
  const result: Resource[] = [];
  const visit = (resource: Resource) => {
    const address = addressOf(resource);
    if (done.has(address)) return;
    if (visiting.has(address)) throw new Error(`${address} points at itself through other resources`);
    visiting.add(address);
    const provider = kinds.providers.find((known) => known.kind === resource.kind);
    for (const reference of provider?.references(resource) ?? []) {
      const target = byAddress.get(reference);
      if (!target) throw new Error(`${address} points at ${reference}, which the repo does not declare`);
      visit(target);
    }
    visiting.delete(address);
    done.add(address);
    result.push(resource);
  };
  resources.forEach(visit);
  return result;
}

function providerFor(kind: string, kinds: Kinds): Provider | ManualKind {
  const found = kinds.providers.find((provider) => provider.kind === kind) ?? kinds.manual.find((manual) => manual.kind === kind);
  if (!found) throw new Error(`no provider for kind ${kind}`);
  return found;
}

// Ids come from the state, so resources created earlier in the same apply resolve too.
export function idsFrom(state: State): Ids {
  return (address) => {
    const entry = state.resources[address];
    if (!entry) throw new Error(`${address} has no id yet; apply it first`);
    return entry.id;
  };
}

export async function planFor(resources: Resource[], kinds: Kinds, state: State): Promise<Action[]> {
  const actions: Action[] = [];
  for (const resource of ordered(resources, kinds)) {
    const address = addressOf(resource);
    const provider = providerFor(resource.kind, kinds);
    const entry = state.resources[address];
    const changed = !entry || hashOf(resource) !== entry.hash;
    if ("steps" in provider) {
      const gone = !changed && provider.find ? !(await provider.find(resource)) : false;
      const note = !entry ? "new" : changed ? "repo changed" : gone ? "gone from Linear" : "";
      actions.push({ address, resource, verb: note ? "manual" : "none", drift: gone, note, steps: note ? provider.steps(resource) : "" });
      continue;
    }
    const live = entry ? await provider.read(entry.id, resource) : null;
    if (!live) {
      actions.push({ address, resource, verb: "create", drift: false, note: entry ? "gone from Linear" : "new", steps: "" });
      continue;
    }
    const drift = live.version !== entry!.version;
    const note = changed && drift ? "repo changed, and changed in Linear since" : changed ? "repo changed" : drift ? "changed in Linear; apply restores the repo's version" : "";
    actions.push({ address, resource, verb: changed || drift ? "update" : "none", drift, note, steps: "" });
  }
  return actions;
}

// Checks every spec against the API before anything is written. References to resources not yet
// created are checked after they exist, so their faults show on the next plan.
export async function faultsIn(actions: Action[], kinds: Kinds, state: State): Promise<string[]> {
  const ids = idsFrom(state);
  const faults: string[] = [];
  for (const action of actions) {
    if (action.verb === "manual" || action.verb === "none") continue;
    const provider = providerFor(action.resource.kind, kinds) as Provider;
    const unresolved = provider.references(action.resource).some((address) => !state.resources[address]);
    if (unresolved) continue;
    for (const fault of await provider.faults(action.resource, ids)) faults.push(`${action.address}: ${fault}`);
  }
  return faults;
}

export async function apply(actions: Action[], kinds: Kinds, state: State, statePath: string, report: (action: Action) => void): Promise<void> {
  const ids = idsFrom(state);
  for (const action of actions) {
    if (action.verb === "none" || action.verb === "manual") continue;
    const provider = providerFor(action.resource.kind, kinds) as Provider;
    const entry = state.resources[action.address];
    const live = action.verb === "create" ? await provider.create(action.resource, ids) : await provider.update(entry!.id, action.resource, ids);
    state.resources[action.address] = { id: live.id, hash: hashOf(action.resource), version: live.version };
    save(state, statePath);
    report(action);
  }
}

// Records that a person took a manual resource's steps, so plans stop listing it until the repo
// changes it. Where the API can read the kind, the resource must exist in Linear first.
export async function complete(address: Address, resources: Resource[], kinds: Kinds, state: State, statePath: string): Promise<void> {
  const resource = resources.find((declared) => addressOf(declared) === address);
  if (!resource) throw new Error(`the repo does not declare ${address}`);
  const provider = providerFor(resource.kind, kinds);
  if (!("steps" in provider)) throw new Error(`${address} is applied by canola, not by hand`);
  const live = provider.find ? await provider.find(resource) : { id: "", version: "" };
  if (!live) throw new Error(`${address} is not in Linear yet:\n${provider.steps(resource)}`);
  state.resources[address] = { id: live.id, hash: hashOf(resource), version: live.version };
  save(state, statePath);
}

// Adopts resources that already exist, matched by natural key, without changing them. The next
// plan then shows where each differs from the repo.
export async function adopt(resources: Resource[], kinds: Kinds, state: State, statePath: string): Promise<Address[]> {
  const ids = idsFrom(state);
  const adopted: Address[] = [];
  for (const resource of ordered(resources, kinds)) {
    const address = addressOf(resource);
    const provider = providerFor(resource.kind, kinds);
    if ("steps" in provider || state.resources[address]) continue;
    const live = await provider.find(resource, ids);
    if (!live) continue;
    state.resources[address] = { id: live.id, hash: "", version: live.version };
    save(state, statePath);
    adopted.push(address);
  }
  return adopted;
}
