---
name: mcp-best-practices
description: Best practices for building and extending this MCP server — adding/registering tools and resources, naming, input schemas, response shape, TypeScript conventions, and keeping docs in sync. Trigger when writing or reviewing code in src/tools/, src/resources/, or src/server.ts, or when asked to add a new MCP tool/resource, review MCP server code, or improve this project's MCP patterns.
---

# MCP Server Best Practices

Reference for working on this repository's Model Context Protocol server (`@modelcontextprotocol/sdk`, stdio transport). Use it when adding, reviewing, or reasoning about tools and resources — not for unrelated tasks.

## How this project is wired

`src/server.ts` is the only place registration happens: it builds one `McpServer`, loops over an `allRunbooks` array to `registerResource`, calls `registerTool` once per tool, then connects a `StdioServerTransport`. Tools live one-per-file under `src/tools/`, each exporting a single pure function `(service: string) => ResponseType`. Resources live one-per-file under `src/resources/`, each exporting a static `Runbook` object. See [CLAUDE.md](../../../CLAUDE.md) for the full architecture and diagrams — read it before making structural changes.

Note: the project README lives at the repo root (`../../../../README.md`), one level above this `devops-incident-mcp/` directory, not inside it — this branch's root README *is* this project's docs.

## Adding a new tool

Work through these steps in order; skipping the schema or docs step is the most common way this drifts.

1. **Name it `verb_noun`, snake_case, unambiguous without context** — matches the existing `get_service_health`, `get_recent_deployments`, `get_active_alerts`. Avoid vague verbs (`handle`, `process`, `do`) and avoid stuffing multiple unrelated actions behind one tool.
2. **Create `src/tools/<camelCaseName>.ts`** exporting:
   - A named response `interface` (e.g. `ServiceHealthResponse`) — never an inline/anonymous return type.
   - A single pure function that takes typed arguments and returns that interface. Keep it side-effect free and synchronous unless a real integration requires `async`.
3. **Write the `inputSchema` with `zod`**, one field per argument, every field with `.describe(...)` explaining what it means and giving an example (`"e.g. payments, auth, api"`). Prefer the narrowest reasonable type (`z.enum([...])` beats `z.string()` when the value set is known) — this project currently accepts free-text service names with a mock fallback, which is a deliberate looseness for a demo; don't silently narrow it without flagging that as a behavior change.
4. **Write a one-sentence, capability-focused `description`** on the tool registration — state what it returns, not how it's implemented (matches the existing three: "Returns current operational health metrics for a service including...").
5. **Register in `src/server.ts`** with `server.registerTool(name, { description, inputSchema }, handler)`. The handler's job is only to call the pure function and wrap the result:
   ```ts
   async ({ service }) => {
     const result = getServiceHealth(service);
     return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
   }
   ```
   Keep every tool's response wrapped the same way — one `content` array with one `text` block containing pretty-printed JSON. Don't have some tools return raw strings and others return JSON; consistency here is what lets a client parse results predictably.
6. **Match the mock-data pattern if no real backend exists yet**: a `Record<string, ResponseType>` keyed by lowercased service name, with a sensible default/fallback response for unknown keys — not a thrown error. Comment what a real implementation would call (a monitoring system, CI/CD API, alerting system, etc.), matching the existing style in `getServiceHealth.ts` / `getRecentDeployments.ts` / `getActiveAlerts.ts`.
7. **Update docs in the same change**: add a row to the tools table in [README.md](../../../../README.md), and update the architecture/diagram sections of [CLAUDE.md](../../../CLAUDE.md) if the new tool changes the picture (new external dependency, new data flow, etc.). A tool that exists in code but not in either doc is treated as incomplete work here.

## Adding a new resource (runbook)

1. Create `src/resources/<camelCaseName>.ts` exporting a `Runbook` object: `{ uri, name, description, mimeType, content }`.
2. URI form is `runbook://<kebab-case-slug>` — keep the scheme (`runbook://`) consistent; don't introduce a second scheme without a reason.
3. `content` is plain-text, structured as: situation trigger → numbered investigation steps → recommended commands → common causes. Follow the shape of the existing three runbooks rather than free-form prose.
4. Add the export to the `allRunbooks` array in `src/server.ts` — registration is a loop, so a new runbook needs no new `registerResource` call, just the array entry.
5. Update the resources table in README.md.

## TypeScript conventions specific to this project

- ESM with `Node16` resolution: relative imports **must** carry the `.js` extension even though the source file is `.ts` (`from "./tools/getServiceHealth.js"`). This is the single most common mistake when porting code from a CommonJS or bundler-based project.
- `strict: true` is on — don't silence errors with `any` or non-null assertions; type the mock-data records explicitly (`Record<string, ResponseType>`) so a missing field is a compile error, not a runtime surprise.
- Export an `interface` for every tool's response shape and every resource's content shape, even where TypeScript could infer it — these interfaces are the de facto contract for anything consuming this server's output.

## Response and schema hygiene (applies to any MCP server, not just this repo)

- **Structured over prose.** Tool results should be machine-parseable JSON, not a paragraph a human has to re-parse. If a tool's output is naturally tabular or nested, keep that shape in the JSON rather than flattening it into strings.
- **Stable field names.** Once a response interface ships, treat its field names as a contract. Adding fields is safe; renaming or removing one is a breaking change — see below.
- **Errors are data, not exceptions, where possible.** Prefer returning a response that describes the failure (e.g. `{ status: "not_found", service }`) over throwing, unless the MCP SDK's own error path is what the client needs (invalid arguments, auth failure). Check how the SDK surfaces thrown errors before relying on them for expected, recoverable conditions.
- **Tool descriptions are prompts.** The `description` you write is what the calling LLM uses to decide when to invoke the tool — write it from the caller's perspective ("returns X for Y"), not as internal documentation.

## Non-negotiables

- **Never introduce a breaking change unless explicitly asked.** That means: don't rename an existing tool, don't remove or rename a response field, don't change a tool's input schema in an incompatible way (making an optional field required, narrowing an accepted type), and don't change a resource's `uri`. If a change seems to require breaking one of these, stop and confirm with the user before proceeding rather than assuming it's fine.
- **Additive changes are always preferred**: new optional fields, new tools, new resources, new enum members — these don't break existing clients.
- **Keep tools single-purpose and modular.** If a tool starts needing a `mode` or `action` parameter to do fundamentally different things, that's a signal it should be split into separate tools instead.
- **Match existing conventions before introducing new ones.** If you want to deviate from a pattern described here (a different response envelope, a different naming scheme, adding `outputSchema`/`structuredContent` for typed results), say so explicitly and explain the tradeoff rather than mixing conventions silently — a server where half the tools follow one pattern and half follow another is harder to reason about than one that's consistently slightly suboptimal.
- **Suggest, don't silently redesign.** If you notice an opportunity to improve — e.g. adopting MCP's `structuredContent`/`outputSchema` fields for typed responses, adding tool annotations (`readOnlyHint`, `destructiveHint`) once real side-effecting tools exist, or splitting a growing tool file — raise it as a suggestion and let the user decide, rather than folding it into an unrelated change.

## Documentation stays in sync

Any change that adds, removes, or changes the shape of a tool or resource must update, in the same pass:

- [README.md](../../../../README.md) — tool/resource tables and usage examples.
- [CLAUDE.md](../../../CLAUDE.md) — architecture description and Mermaid diagrams if the change affects the shape of the system (new external dependency, new component, changed request flow), not just a new leaf-level tool.

Code and docs disagreeing is treated as a bug, not a nitpick.
