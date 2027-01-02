// Reads the repo's resources: manifests in linear/*.yaml, each document { kind, name, spec }, and
// Agent Skills, the open standard Linear's agent also reads. Skills come from the repo's
// .agents/skills/<name>/SKILL.md and from Canola's own skills/<name>/SKILL.md. Every skill ends with
// the team's enabled rules, skills/protocol.md and trackers/linear.md.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAllDocuments, parse } from "yaml";
import { z } from "zod";
import type { Resource } from "./engine/resource.ts";
import { rulesFor, rulesSection } from "./rules.ts";

const Manifest = z.object({ kind: z.string(), name: z.string(), spec: z.record(z.string(), z.unknown()) }).strict();

// Agent Skills frontmatter (agentskills.io): name and description are required, metadata is free.
const SkillFront = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string(),
  metadata: z.record(z.string(), z.string()).optional(),
});

const canolaSkills = fileURLToPath(new URL("../skills", import.meta.url));

function skillDirsIn(folder: string): string[] {
  return existsSync(folder)
    ? readdirSync(folder)
        .sort()
        .filter((dir) => existsSync(join(folder, dir, "SKILL.md")))
        .map((dir) => join(folder, dir))
    : [];
}

// The tracker file says what the skills' general words mean in Linear, the only tracker so far, and
// names the MCP server agents reach Linear through.
const TrackerFront = z.object({ mcp: z.string().url() }).strict();
const trackerMatch = readFileSync(fileURLToPath(new URL("../trackers/linear.md", import.meta.url)), "utf8").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
export const tracker = { ...TrackerFront.parse(parse(trackerMatch[1])), text: trackerMatch[2].trim() };

/**
 * Every skill as the SKILL.md text an agent reads, keyed by its folder name: the repo's own skills,
 * then Canola's, each followed by the team's enabled rules, the protocol and the tracker file. The same text is applied to Linear and written for
 * laptop sessions, so both runtimes follow the same steps.
 */
export function skillsIn(root: string): { name: string; text: string }[] {
  const ending = `${rulesSection(rulesFor(root))}\n\n${readFileSync(join(canolaSkills, "protocol.md"), "utf8").trim()}\n\n${tracker.text}`;
  return [...skillDirsIn(join(root, ".agents", "skills")), ...skillDirsIn(canolaSkills)].map((dir) => ({
    name: dir.split(/[\\/]/).pop()!,
    text: `${readFileSync(join(dir, "SKILL.md"), "utf8").trimEnd()}\n\n${ending}\n`,
  }));
}

// A SKILL.md becomes a Linear AgentSkill: its body is the skill's body, metadata.title its title,
// and metadata.team the team it is shared with. Without a team, the skill is the workspace's.
function skillFrom(name: string, text: string): Resource {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`skill ${name} needs Agent Skills frontmatter between --- lines`);
  const front = SkillFront.parse(parse(match[1]));
  if (front.name !== name) throw new Error(`skill ${name} is named ${front.name} in its frontmatter`);
  const title = front.metadata?.title ?? front.name;
  const team = front.metadata?.team;
  return { kind: "AgentSkill", name: front.name, spec: { title, body: match[2].trim(), ...(team ? { team } : {}) } };
}

export function resourcesIn(root: string): Resource[] {
  const manifests = join(root, "linear");
  const fromYaml = (existsSync(manifests) ? readdirSync(manifests) : [])
    .filter((file) => file.endsWith(".yaml"))
    .sort()
    .flatMap((file) =>
      parseAllDocuments(readFileSync(join(manifests, file), "utf8")).map((document, index) => {
        const parsed = Manifest.safeParse(document.toJS());
        if (!parsed.success) throw new Error(`linear/${file} document ${index + 1}: ${parsed.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`).join(", ")}`);
        return parsed.data;
      }),
    );
  // An AgentSkill manifest adds spec fields, such as the team, to the skill file of the same name.
  const skillDocs = fromYaml.filter((doc) => doc.kind === "AgentSkill");
  const skillFields = new Map(skillDocs.map((doc) => [doc.name, doc.spec]));
  if (skillFields.size < skillDocs.length) throw new Error("an AgentSkill manifest is declared twice");
  const skills = skillsIn(root).map((skill) => {
    const resource = skillFrom(skill.name, skill.text);
    const fields = skillFields.get(skill.name);
    skillFields.delete(skill.name);
    return fields ? { ...resource, spec: { ...resource.spec, ...fields } } : resource;
  });
  if (skillFields.size) throw new Error(`AgentSkill manifests name no skill file: ${[...skillFields.keys()].join(", ")}`);
  const resources = [...fromYaml.filter((doc) => doc.kind !== "AgentSkill"), ...skills];
  const seen = new Set<string>();
  for (const resource of resources) {
    const address = `${resource.kind}/${resource.name}`;
    if (seen.has(address)) throw new Error(`${address} is declared twice`);
    seen.add(address);
  }
  return resources;
}
