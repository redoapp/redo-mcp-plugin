#!/usr/bin/env node
// Checks the plugin before it merges: every manifest has the same version,
// any change to what installs see comes with a new version in release.json,
// and every skill's frontmatter is complete. No dependencies; run from the repo root.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

const MANIFESTS = [
  "plugin.json",
  ".claude-plugin/plugin.json",
  ".cursor-plugin/plugin.json",
];
const MAX_SKILL_LINES = 150;
const errors = [];

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** Sorts keys at every level, so JSON formatting and key order leave the hash alone. */
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, item]) => [key, canonical(item)]),
    );
  }
  return value;
}

/** What installs see: the skills, the MCP config, and the manifests minus `version`. */
function contentHash(skillNames) {
  const files = [
    ...skillNames.map((name) => `skills/${name}/SKILL.md`),
    ".claude-plugin/plugin.json",
    ".cursor-plugin/plugin.json",
    ".mcp.json",
    "mcp.json",
    "plugin.json",
  ];
  const hash = createHash("sha256");
  for (const file of files) {
    let text = readFileSync(file, "utf8");
    if (file.endsWith(".json")) {
      const parsed = JSON.parse(text);
      const value = file.endsWith("plugin.json")
        ? Object.fromEntries(
            Object.entries(parsed).filter(([key]) => key !== "version"),
          )
        : parsed;
      text = JSON.stringify(canonical(value));
    }
    hash.update(`${file}\n${text}\n`);
  }
  return hash.digest("hex");
}

/** Reads the small YAML subset skill frontmatter uses: scalars, folded lines, one nested map. */
function frontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) return undefined;
  const fields = {};
  let key;
  for (const line of match[1].split("\n")) {
    const top = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (top) {
      key = top[1];
      fields[key] = top[2];
      continue;
    }
    const nested = /^ {2}([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (key === "metadata" && nested) {
      fields.metadata =
        typeof fields.metadata === "object" ? fields.metadata : {};
      fields.metadata[nested[1]] = nested[2];
    } else if (key && line.startsWith("  ")) {
      fields[key] = `${fields[key]} ${line.trim()}`.trim();
    }
  }
  for (const [name, value] of Object.entries(fields)) {
    if (typeof value === "string")
      fields[name] = value.replace(/^["']|["']$/g, "");
  }
  return { fields, body: text.slice(match[0].length) };
}

const versions = MANIFESTS.map((file) => readJson(file).version);
if (new Set(versions).size !== 1 || !versions[0]) {
  errors.push(
    `Manifests disagree on version: ${MANIFESTS.map((f, i) => `${f}=${versions[i]}`).join(", ")}`,
  );
}
const version = versions[0];

const skillNames = readdirSync("skills").sort();
for (const name of skillNames) {
  const file = `skills/${name}/SKILL.md`;
  const parsed = frontmatter(readFileSync(file, "utf8"));
  if (!parsed) {
    errors.push(`${file}: missing --- frontmatter ---`);
    continue;
  }
  const { fields, body } = parsed;
  if (!/^redo-[a-z0-9]+(-[a-z0-9]+)*$/.test(name))
    errors.push(`${file}: folder must be redo- plus kebab-case`);
  if (fields.name !== name)
    errors.push(
      `${file}: name "${fields.name}" must match its folder "${name}"`,
    );
  if (!fields.description) errors.push(`${file}: needs a description`);
  else if (!fields.description.startsWith("Use when"))
    errors.push(`${file}: description must start with "Use when"`);
  else if (fields.description.length > 300)
    errors.push(
      `${file}: description is ${fields.description.length} characters; keep it under 300`,
    );
  const requires =
    typeof fields.metadata === "object"
      ? (fields.metadata["redo-requires"] ?? "")
      : "";
  if (!/^[a-z0-9_]+( [a-z0-9_]+)*$/.test(requires))
    errors.push(
      `${file}: metadata.redo-requires must list the public tools it needs, space-separated`,
    );
  const lines = body.split("\n").length;
  if (lines > MAX_SKILL_LINES)
    errors.push(
      `${file}: body is ${lines} lines; keep it under ${MAX_SKILL_LINES}`,
    );
}

const release = readJson("release.json").versions ?? {};
const content = contentHash(skillNames);
if (release[version] !== content) {
  errors.push(
    `The plugin's content doesn't match version ${version} in release.json. Installed plugins only update on a new version: bump "version" in ${MANIFESTS.join(", ")}, then add "<new version>": "${content}" to release.json.`,
  );
}
const reused = Object.entries(release).filter(
  ([other, hash]) => other !== version && hash === content,
);
if (reused.length > 0)
  errors.push(`release.json: version ${reused[0][0]} already has this content`);

if (errors.length > 0) {
  for (const error of errors) console.error(`✗ ${error}`);
  process.exit(1);
}
console.log(
  `✓ Plugin ${version}: ${skillNames.length} skills, manifests and release.json agree`,
);
