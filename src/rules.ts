// Rules say what a well-kept issue or project looks like, the way ESLint's rules say what good code
// looks like. Each rule is a file in rules/<id>.md: a description, whether a skill fixes it (fixable)
// or asks a person (hasSuggestions), default options, and text for the agent with {{option}}
// placeholders. A team's canola.yaml turns rules on with a severity and sets their options, the way
// eslint.config.js does. Without one, the recommended config applies.
//
// Skills read the enabled rules as text. lint checks the rules a program can check without judgement.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, stringify } from "yaml";
import { z } from "zod";

const canolaRoot = fileURLToPath(new URL("..", import.meta.url));

const Front = z
  .object({
    description: z.string(),
    fixable: z.literal(true).optional(),
    hasSuggestions: z.literal(true).optional(),
    defaultOptions: z.record(z.string(), z.unknown()).default({}),
  })
  .strict()
  .refine((front) => Boolean(front.fixable) !== Boolean(front.hasSuggestions), "a rule is either fixable or has suggestions");

const Severity = z.enum(["off", "warn", "error"]);
const Setting = z.union([Severity, z.tuple([Severity, z.record(z.string(), z.unknown())])]);
// rules may hold only comments, as in the file init writes, which YAML reads as null.
const Config = z.object({ extends: z.string().optional(), rules: z.record(z.string(), Setting).nullish() }).strict();

export type Rule = {
  id: string;
  fixable: boolean;
  severity: "warn" | "error";
  options: Record<string, unknown>;
  // The rule's text for the agent, with its options filled in.
  text: string;
};

// One value as the agent reads it: a map becomes one "- key: value" line per entry, a list a comma list.
function phrase(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") return Object.entries(value).map(([key, item]) => `- ${key}: ${item}`).join("\n");
  return String(value);
}

function configAt(path: string): z.infer<typeof Config> {
  const parsed = Config.safeParse(parse(readFileSync(path, "utf8")) ?? {});
  if (!parsed.success) throw new Error(`${path}: ${parsed.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`).join(", ")}`);
  return parsed.data;
}

// The rule settings a config holds, after those of the config it extends, as ESLint merges them:
// a later setting replaces the severity, and its options, when given, replace the options.
function settingsOf(path: string): Map<string, z.infer<typeof Setting>> {
  const config = configAt(path);
  // extends names one of Canola's configs, such as recommended, or a .yaml file beside this one.
  const base = config.extends?.endsWith(".yaml") ? join(dirname(path), config.extends) : join(canolaRoot, "configs", `${config.extends}.yaml`);
  const settings = config.extends ? settingsOf(base) : new Map();
  for (const [id, setting] of Object.entries(config.rules ?? {})) {
    const earlier = settings.get(id);
    settings.set(id, typeof setting === "string" && Array.isArray(earlier) ? [setting, earlier[1]] : setting);
  }
  return settings;
}

const recommendedPath = join(canolaRoot, "configs", "recommended.yaml");

// Every rule file in rules/, in id order, with its frontmatter checked.
function ruleFiles(): { id: string; front: z.infer<typeof Front>; body: string }[] {
  const folder = join(canolaRoot, "rules");
  return readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      const id = file.slice(0, -3);
      const match = readFileSync(join(folder, file), "utf8").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!match) throw new Error(`rules/${file} needs frontmatter between --- lines`);
      return { id, front: Front.parse(parse(match[1])), body: match[2].trim() };
    });
}

/**
 * The rules a team has turned on, in file order, each with its severity and options filled in.
 * The team's settings come from canola.yaml at root, or from the recommended config when there is
 * none. Throws when a setting names no rule, or a rule file breaks the format.
 */
export function rulesFor(root: string): Rule[] {
  const configPath = join(root, "canola.yaml");
  const settings = settingsOf(existsSync(configPath) ? configPath : recommendedPath);
  const files = ruleFiles();
  const unknown = [...settings.keys()].filter((id) => !files.some((file) => file.id === id));
  if (unknown.length) throw new Error(`canola.yaml names no rule: ${unknown.join(", ")}`);
  return files.flatMap(({ id, front, body }) => {
    const setting = settings.get(id) ?? "off";
    const [severity, overrides] = typeof setting === "string" ? [setting, {}] : setting;
    if (severity === "off") return [];
    const options = { ...front.defaultOptions, ...overrides };
    const text = body.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
      if (!(name in options)) throw new Error(`rules/${id}.md uses {{${name}}}, which is not an option`);
      return phrase(options[name]);
    });
    return [{ id, fixable: Boolean(front.fixable), severity, options, text }];
  });
}

/**
 * The canola.yaml that init writes: it extends recommended, and lists every rule as a commented
 * line at its recommended severity with its default options, so each setting can be seen and
 * changed in place, as tsc --init lists every compiler option.
 */
export function starterConfig(): string {
  const recommended = settingsOf(recommendedPath);
  const lines = ruleFiles().map(({ id, front }) => {
    const severity = recommended.get(id) ?? "off";
    const setting = Object.keys(front.defaultOptions).length ? stringify([severity, front.defaultOptions], { collectionStyle: "flow", lineWidth: 0 }).trim() : severity;
    return `\n  # ${front.fixable ? "🔧" : "💡"} ${front.description}\n  # ${id}: ${setting}`;
  });
  return [
    "# Which of Canola's rules are on. Every rule is listed below at its recommended severity,",
    "# with its default options. Uncomment a line to change it.",
    "#   error  lint reports it and exits with 1",
    "#   warn   lint reports it and exits with 0",
    "#   off    the skills and lint ignore it",
    "# 🔧 Canola fixes it.  💡 Canola asks a person.",
    "# The skills carry a copy of these rules: run `canola apply` or `canola skills` after a change.",
    "# Every rule: https://github.com/zacchaeuschok/canola-linear/blob/main/docs/05-rules.md",
    "extends: recommended",
    "rules:",
    ...lines,
    "",
  ].join("\n");
}

/** The Rules section every skill ends with: each enabled rule, whether it is fixed or asked, and its text. */
export function rulesSection(rules: Rule[]): string {
  return [
    "## Rules",
    "",
    "Each rule says what a well-kept issue or project looks like. A fix rule is one Canola's skills fix by saving, following the protocol. A suggest rule is one Canola asks a person about: Remind, Brief and Report ask, and no skill saves a fix for it.",
    ...rules.map((rule) => `\n### ${rule.id} (${rule.fixable ? "fix" : "suggest"})\n\n${rule.text}`),
  ].join("\n");
}

export type Issue = {
  identifier: string;
  title: string;
  assignee: string | null;
  // The status name, and Linear's type for it: triage, backlog, unstarted, started, completed or canceled.
  state: string;
  stateType: string;
  dueDate: string | null;
  // The issue's labels in the Workstream group, and whether its team has that group.
  workstreams: string[];
  teamHasWorkstreams: boolean;
};

// What a problem is found on: an issue's identifier, or a person's name for rules about a person.
export type Problem = { subject: string; rule: string; severity: "warn" | "error"; message: string };

const daysBetween = (from: Date, to: string) => Math.floor((Date.parse(to) - from.getTime()) / 86_400_000);

// The checks a program can make without judgement, by rule id. Each takes every open issue that
// has left Triage and the rule's options, and returns [subject, message] pairs. Rules with no check
// here need an agent's judgement.
const checks: Record<string, (issues: Issue[], options: Record<string, any>, today: Date) => [string, string][]> = {
  "title-verb": (issues, options) =>
    issues.filter((issue) => !(issue.title.split(" ")[0] in options.verbs)).map((issue) => [issue.identifier, `starts with "${issue.title.split(" ")[0]}", not one of ${Object.keys(options.verbs).join(", ")}`]),
  "title-length": (issues, options) =>
    issues.flatMap((issue): [string, string][] => [
      ...(issue.title.length > options.longest ? [[issue.identifier, `is ${issue.title.length} characters, over ${options.longest}`] as [string, string]] : []),
      ...(/^\[|\.$/.test(issue.title) ? [[issue.identifier, "has a prefix or a full stop"] as [string, string]] : []),
    ]),
  "one-outcome": (issues) => issues.filter((issue) => /\band\b/i.test(issue.title)).map((issue) => [issue.identifier, `title joins outcomes with "and"`]),
  workstream: (issues) =>
    issues
      .filter((issue) => issue.teamHasWorkstreams && issue.workstreams.length !== 1)
      .map((issue) => [issue.identifier, issue.workstreams.length ? `has ${issue.workstreams.length} Workstream labels: ${issue.workstreams.join(", ")}` : "has no Workstream label"]),
  owner: (issues) => issues.filter((issue) => !issue.assignee).map((issue) => [issue.identifier, "has no assignee"]),
  overdue: (issues, options, today) =>
    issues.flatMap((issue): [string, string][] => {
      if (!issue.dueDate) return [];
      const days = daysBetween(today, issue.dueDate);
      if (days < 0) return [[issue.identifier, `was due ${issue.dueDate}`]];
      return days <= options.days ? [[issue.identifier, `is due ${issue.dueDate}`]] : [];
    }),
  "work-in-progress": (issues, options) => {
    const started = Map.groupBy(issues.filter((issue) => issue.stateType === "started" && issue.assignee && !options.ignore.includes(issue.state)), (issue) => issue.assignee!);
    return [...started].filter(([, own]) => own.length > options.max).map(([person, own]) => [person, `has ${own.length} issues started, over ${options.max}: ${own.map((issue) => issue.identifier).join(", ")}`]);
  },
};

/** Every problem the enabled rules' checks find in these issues, in rule order. Rules without a check find nothing here. */
export function problemsIn(issues: Issue[], rules: Rule[], today: Date): Problem[] {
  return rules.flatMap((rule) =>
    (checks[rule.id]?.(issues, rule.options, today) ?? []).map(([subject, message]) => ({ subject, rule: rule.id, severity: rule.severity, message })),
  );
}
