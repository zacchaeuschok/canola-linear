// Reads the repo's resources: manifests in linear/*.yaml, each document { kind, name, spec }, and
// Agent Skills in .agents/skills/<name>/SKILL.md, the open standard Linear's coding agent also reads.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseAllDocuments, parse } from "yaml";
import { z } from "zod";
import type { Resource } from "./engine/resource.ts";

const Manifest = z.object({ kind: z.string(), name: z.string(), spec: z.record(z.string(), z.unknown()) }).strict();

// Agent Skills frontmatter (agentskills.io): name and description are required, metadata is free.
const SkillFront = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string(),
  metadata: z.record(z.string(), z.string()).optional(),
});

// A SKILL.md becomes a Linear AgentSkill: its body is the skill's body, metadata.title its title,
// and metadata.team the team it is shared with.
function skillFrom(path: string): Resource {
  const match = readFileSync(path, "utf8").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${path} needs Agent Skills frontmatter between --- lines`);
  const front = SkillFront.parse(parse(match[1]));
  const title = front.metadata?.title ?? front.name;
  const team = front.metadata?.team;
  return { kind: "AgentSkill", name: front.name, spec: { title, body: match[2].trim(), ...(team ? { team } : {}) } };
}

export function resourcesIn(root: string): Resource[] {
  const manifests = join(root, "linear");
  const fromYaml = readdirSync(manifests)
    .filter((file) => file.endsWith(".yaml"))
    .sort()
    .flatMap((file) =>
      parseAllDocuments(readFileSync(join(manifests, file), "utf8")).map((document, index) => {
        const parsed = Manifest.safeParse(document.toJS());
        if (!parsed.success) throw new Error(`linear/${file} document ${index + 1}: ${parsed.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`).join(", ")}`);
        return parsed.data;
      }),
    );
  const skills = join(root, ".agents", "skills");
  const fromSkills = existsSync(skills)
    ? readdirSync(skills)
        .sort()
        .filter((dir) => existsSync(join(skills, dir, "SKILL.md")))
        .map((dir) => skillFrom(join(skills, dir, "SKILL.md")))
    : [];
  const resources = [...fromYaml, ...fromSkills];
  const seen = new Set<string>();
  for (const resource of resources) {
    const address = `${resource.kind}/${resource.name}`;
    if (seen.has(address)) throw new Error(`${address} is declared twice`);
    seen.add(address);
  }
  return resources;
}
