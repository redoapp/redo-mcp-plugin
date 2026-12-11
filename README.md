# Redo plugin for AI assistants

Manage returns, analytics and the rest of your [Redo](https://redo.com) store
from Claude, ChatGPT, Codex, Cursor and GitHub Copilot.

The plugin connects your assistant to Redo's hosted MCP server
(`https://mcp.getredo.com/mcp`) and adds skills: step-by-step playbooks that
help the assistant use Redo's tools in the right order and check with you
before it changes anything.

| Skill                 | Use it to                                                                         |
| --------------------- | --------------------------------------------------------------------------------- |
| `redo-process-return` | Accept, reject, refund, restock, approve, close or reopen a return                |
| `redo-analytics`      | Get return rates, refunds, exchanges and top returned products, or build a report |

You sign in with your Redo account the first time a tool runs. The assistant
can only see and do what your Redo user can.

## Install

- **Claude, ChatGPT and Cursor:** install Redo from each app's plugin
  directory.
- **Try it locally:** clone this repository and run `claude --plugin-dir .`

Already connected to the Redo MCP without the plugin? The server offers the
same skills through its `list_skills` and `get_skill` tools.

## Files

| File                                       | Read by                                               |
| ------------------------------------------ | ----------------------------------------------------- |
| `skills/<name>/SKILL.md`                   | Every host                                            |
| `plugin.json` + `mcp.json`                 | Agent Plugins standard: ChatGPT/Codex, GitHub Copilot |
| `.claude-plugin/plugin.json` + `.mcp.json` | Claude Code and the Claude plugin directory           |
| `.cursor-plugin/plugin.json`               | Cursor (reads `.mcp.json`)                            |

## Contributing

This GitLab project is the source of truth:
https://gitlab.com/redo/open/redo-mcp-plugin. The GitHub copy is a read-only
mirror. Read [CONTRIBUTING.md](CONTRIBUTING.md) before adding or changing a
skill.

## Links

- [Redo MCP server docs](https://developers.redo.com/docs/mcp-server/introduction)
- [Privacy policy](https://www.getredo.com/privacy-policy)
- [Terms](https://www.getredo.com/terms-conditions)

MIT licensed. See [LICENSE](LICENSE).
