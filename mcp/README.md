# CREDIXA MCP Workspace

This folder keeps the MCP work separate from the main Credixa app surfaces.

Layout:

- `server/` contains the MCP server source, launchers, and build outputs.
- `docs/` contains MCP and control-plane planning documents.
- `bundle/` contains the MCP file map and live verification notes.
- `logs/` contains root-level MCP run logs moved out of the app root.
- `.mcp.json` contains the local MCP client launcher config for this workspace.

Typical entry points:

- local launcher: `mcp/server/run-mcp.cmd`
- server guide: `mcp/server/README.md`
- planning index: `mcp/docs/`
