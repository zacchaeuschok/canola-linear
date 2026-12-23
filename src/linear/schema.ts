// Checks inputs against Linear's own GraphQL input types, read from the API, so a misspelt or
// retired field fails at plan time instead of on write.
import type { LinearClient } from "@linear/sdk";

const known = new Map<string, Promise<Set<string>>>();

function fieldsOf(linear: LinearClient, typeName: string): Promise<Set<string>> {
  if (!known.has(typeName)) {
    known.set(
      typeName,
      linear.client
        .rawRequest<{ __type: { inputFields: { name: string }[] } | null }, { name: string }>(
          `query ($name: String!) { __type(name: $name) { inputFields { name } } }`,
          { name: typeName },
        )
        .then(({ data }) => {
          if (!data?.__type) throw new Error(`Linear has no input type ${typeName}`);
          return new Set(data.__type.inputFields.map((field) => field.name));
        }),
    );
  }
  return known.get(typeName)!;
}

export async function unknownFields(linear: LinearClient, input: Record<string, unknown>, typeName: string): Promise<string[]> {
  const fields = await fieldsOf(linear, typeName);
  return Object.keys(input)
    .filter((key) => !fields.has(key))
    .map((key) => `${typeName} has no field "${key}"`);
}
