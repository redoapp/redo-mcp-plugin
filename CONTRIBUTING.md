# Contributing

Every skill here ships to every Redo merchant's assistant, in every host, and
is public. Each one has to earn its place and be proven before it merges.

## 1. Should this be a skill?

Add one only if all three are true:

1. **It's a multi-step job.** It needs two or more tools in a set order, or an
   action the merchant must confirm first (refunds, deletes, sends, publishes).
2. **Assistants get it wrong without it.** You ran the task without the skill
   (step 4) and saw a real failure: wrong tool, wrong order, acting without
   confirming, or made-up numbers.
3. **No existing skill covers it.** If one is close, extend it instead of
   adding a near-duplicate that competes for the same requests.

Put it somewhere else when:

| What you want to say                        | Where it goes                                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| How to use one tool, or what a field means  | That tool's description or schema in the Redo MCP server                                        |
| A rule for every request, for every client  | The MCP server's `instructions`; keep them short (ChatGPT weighs the first 512 characters most) |
| A tool is missing or returns the wrong data | Fix or add the tool; a skill can't work around it                                               |
| Product help for merchants                  | The Redo help center                                                                            |

## 2. Write the SKILL.md

Copy `skills/redo-process-return/SKILL.md` (actions) or
`skills/redo-analytics/SKILL.md` (read-only) as the starting shape.

Frontmatter (`scripts/check.mjs` enforces each rule):

- `name`: `redo-` plus a kebab-case task, matching the folder.
- `description`: starts with "Use when a Redo merchant ...", names the words
  that should trigger it, under 300 characters. Assistants pick a skill from
  this line alone.
- `metadata.redo-requires`: space-separated public MCP tool names the skill
  can't work without. The server hides the skill from a user who lacks any of
  them, and Redo's server tests fail if one isn't a real tool. Leave optional
  tools out and say in the body what to do when one is missing.

Body:

- **Under 150 lines, one file.** Keep every rule inline; assistants often skip
  linked files.
- **Only public tool names**, exactly as the MCP's `tools/list` shows them.
- **Numbered steps** in the order the tools run, each naming its tool.
- **Confirm before any write.** Copy the confirmation rule from
  `redo-process-return`: send the final plan alone and ask "Shall I go ahead?
  (yes/no)"; an answer to another question is never a yes. Never retry a write
  after an error without telling the merchant.
- **Never invent data.** Say what to do when a tool returns nothing or is
  missing (the account lacks that permission: say so, don't work around it).
- **A "Never" section** for the mistakes you saw in step 4.
- **No secrets, merchant data, internal links or escalation rules.** Each
  client decides when to hand off to a person.
- Plain words a merchant would use.

## 3. Version it

Any change to a skill, the MCP config or a manifest needs a new version;
installed plugins only update when it changes.

1. Bump `version` in `plugin.json`, `.claude-plugin/plugin.json` and
   `.cursor-plugin/plugin.json`: minor for a new or removed skill, patch for an
   edit.
2. Run `node scripts/check.mjs`. It prints the new hash; add it to
   `release.json` under the new version.

CI runs the same check on every MR.

## 4. Prove it: before and after

A new skill, or an edit that changes behavior, merges only with a before/after
table in the MR.

1. Write at least 5 merchant requests the skill should handle, in a merchant's
   own words, plus 2 that look similar but it should not take over.
2. For each, write what a correct run must do. For a write skill, "confirms
   before acting" is always a must.
3. Run every request twice on the same test data: without the change, then
   with it (`claude --plugin-dir .`). Never use a real merchant's store for a
   skill that writes. Try a second host (Cursor or Codex) if you can.
4. Put the table in the MR: request, passed before, passed after, what
   changed. Merge only if "after" beats "before", the 2 negative requests
   didn't change, and the other skills' tasks didn't get worse.

## 5. After it merges

- The GitHub mirror updates automatically.
- Redo engineers bump the plugin version the MCP server pins, so `list_skills`
  serves it; the server's tests check every required tool exists.
- Directory listings pick up the new version on their next review.
