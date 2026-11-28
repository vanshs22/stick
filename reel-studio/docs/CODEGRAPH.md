# CodeGraph: read the code through the graph, not through files

Installed (`npm i -g @colbymchenry/codegraph`, v1.6.5), indexed in `/home/user/stick/.codegraph/` (git-ignored, 349 files, 7,737 symbols, 20,237 edges), telemetry off, wired into Claude Code as an MCP server (`codegraph serve --mcp`, tool `codegraph_explore`, appears after a restart). Re-create in a new sandbox: `npm i -g @colbymchenry/codegraph && cd <repo> && codegraph init --local-only && codegraph install --target=claude --yes && codegraph telemetry off`.

## The rule (saves credits)
Before opening any file in this repo, ask the graph, and read only the returned line ranges. Never `cat`/`sed` a whole file to find one thing.
| question | command |
|---|---|
| where is X and how does the area work | `codegraph explore "<topic words>"` |
| who calls fn Y | `codegraph callers Y` |
| what does Y call | `codegraph callees Y` |
| what breaks if I change Y | `codegraph impact Y` |
| one symbol's source or a file with dependents | `codegraph node <name>` |
| which tests to run after editing files | `codegraph affected <files...>` |
After editing many files: `codegraph sync` (auto-sync is on in a live session).

## Seen in use
`codegraph callers cameraAt` -> Stage3D.tsx:70 only (the critic and planner import it indirectly), in one short answer instead of grepping 6 folders.
