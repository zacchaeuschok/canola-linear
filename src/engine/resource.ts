// A resource is one thing the repo declares: its kind (a Linear type name), the name canola
// tracks it by, and its spec. The engine plans and applies resources through providers and
// never knows what a provider talks to.

export type Resource = { kind: string; name: string; spec: Record<string, unknown> };

export type Address = string;

export function addressOf(resource: { kind: string; name: string }): Address {
  return `${resource.kind}/${resource.name}`;
}

// What a provider reports about a resource as it exists. The version changes whenever anyone
// changes the resource, so a version that differs from the one last applied means drift.
export type Live = { id: string; version: string };

// Resolves another resource's address to its id, for specs that point at other resources.
export type Ids = (address: Address) => string;

export interface Provider {
  kind: string;
  // Addresses this resource points at, which must exist before it.
  references(resource: Resource): Address[];
  // Problems with the spec, found before anything is written.
  faults(resource: Resource, ids: Ids): Promise<string[]>;
  // The existing resource this one should adopt, found by its natural key.
  find(resource: Resource, ids: Ids): Promise<Live | null>;
  read(id: string, resource: Resource): Promise<Live | null>;
  create(resource: Resource, ids: Ids): Promise<Live>;
  update(id: string, resource: Resource, ids: Ids): Promise<Live>;
}

// A kind the API cannot write. Plans list it with the steps a person takes instead, until they
// complete it. find, where the API can read the kind, shows whether the steps were taken.
export type ManualKind = {
  kind: string;
  steps(resource: Resource): string;
  find?(resource: Resource): Promise<Live | null>;
};
