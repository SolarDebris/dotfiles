# dotfiles
A compilation of all of my configuration files mainly regarding terminals and a few other things

## AI tools

Copy individual files into the matching user configuration directories. Merge settings you want to keep from your existing files.

| Repo path | User config directory | Contents |
| --- | --- | --- |
| `llms/claude/` | `~/.claude/` | Claude Code settings and a separate MCP export |
| `llms/codex/` | `~/.codex/` | Codex settings, profile layers, and local model catalogs |
| `llms/pi/agent/` | `~/.pi/agent/` | Pi settings, local model definitions, and the tokens-per-second extension |
| `.config/opencode/` | `~/.config/opencode/` | OpenCode providers, MCP servers, TUI settings, custom agents, and plugin dependencies |
| `.config/llamacpp/` | `~/.config/llamacpp/` | Qwen chat template for llama.cpp |

For Claude Code, import or merge the entries from `mcp-servers.json` into the `mcpServers` map in `~/.claude.json`. For Codex, `codex -p llama` selects the local router at `127.0.0.1:8090`. Update absolute catalog paths and local MCP executable paths on other machines.

Set `PI_LOCAL_API_KEY` outside the repo before using Pi. For a local server without authentication, `export PI_LOCAL_API_KEY=local` is sufficient.

Authenticate separately on each machine. The config snapshots exclude credentials, hooks with local commands, project trust, command approvals, sessions, histories, and caches. App directory ignore rules limit which files Git discovers.

## Terminal configs

- Copy `.config/rex/init.lua` to `~/.config/rex/init.lua` for the Rex action that applies the Dracula palette to a pane.
- Copy `.wezterm.lua` to `~/.wezterm.lua` for WezTerm's Dracula color scheme.
