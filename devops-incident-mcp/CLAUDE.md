# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — run the server directly from TypeScript source via `tsx` (no build step; use this for iteration)
- `npm run build` — compile `src/` to `dist/` via `tsc`
- `npm start` — run the compiled server from `dist/server.js` (requires `npm run build` first)

There is no test suite or linter configured in this repository.

## Architecture

This is a **Model Context Protocol (MCP) server** that exposes DevOps incident-response knowledge to MCP-compatible clients (Claude Desktop, Cursor, etc.) over **stdio transport**. Everything is wired together in a single entry point, `src/server.ts`:

- An `McpServer` instance (from `@modelcontextprotocol/sdk`) is created and connected to a `StdioServerTransport`.
- Four **tools** are registered with `server.registerTool(name, { description, inputSchema }, handler)`. Each tool takes a single `service` string argument (validated with `zod`) and returns its result as a JSON-stringified text content block.
- Three **resources** (runbooks) are registered in a loop with `server.registerResource(name, uri, metadata, handler)`, reading from a shared `Runbook` array (`allRunbooks`).

### Component diagram

```mermaid
flowchart LR
    client["MCP Client\n(Claude Desktop / Cursor)"]

    subgraph proc["devops-incident-mcp — node process"]
        direction TB
        transport["StdioServerTransport\n(stdin / stdout, JSON-RPC)"]
        mcpserver["McpServer\nsrc/server.ts"]

        subgraph tools["tools/"]
            direction TB
            t1["get_service_health"]
            t2["get_recent_deployments"]
            t3["get_active_alerts"]
            t4["get_service_logs"]
        end

        subgraph resources["resources/"]
            direction TB
            r1["runbook://payment-failure"]
            r2["runbook://high-cpu"]
            r3["runbook://kubernetes-pod-crash"]
        end

        transport <--> mcpserver
        mcpserver --> tools
        mcpserver --> resources
    end

    mock[("in-memory mock data\n(no external calls)")]

    client <-->|"stdio (spawned child process)"| transport
    tools -.-> mock
```

### Request flow

Every tool call follows the same round trip: the client's LLM decides to invoke a tool, the SDK validates arguments against the `zod` schema, the handler looks up mock data by service name, and the result comes back as a JSON text content block.

```mermaid
sequenceDiagram
    participant U as User
    participant C as MCP Client (LLM)
    participant T as StdioServerTransport
    participant S as McpServer
    participant H as Tool handler
    participant D as Mock data (in-memory)

    U->>C: "Why is payments degraded?"
    C->>C: decide to call get_service_health
    C->>T: JSON-RPC tools/call { service: "payments" }
    T->>S: dispatch by tool name
    S->>S: validate args against zod inputSchema
    S->>H: getServiceHealth("payments")
    H->>D: lookup mockData["payments"]
    D-->>H: { status, error_rate, latency, ... }
    H-->>S: ServiceHealthResponse
    S-->>T: { content: [{ type: "text", text: JSON }] }
    T-->>C: JSON-RPC result
    C-->>U: synthesized answer
```

Resource reads (`resources/read` on a `runbook://` URI) follow the same transport round trip but skip validation and the mock-data lookup — the handler returns the runbook's static `content` directly.

### Tools vs. Resources

- **Tools** (`src/tools/*.ts`) are per-service data lookups: `getServiceHealth`, `getRecentDeployments`, `getActiveAlerts`, `getServiceLogs`. Each exports a single pure function `(service: string) => ResponseType` backed by an in-memory `mockData` record keyed by lowercased service name (`payments`, `auth`, `api`), with a generic fallback response for unknown services. There are no external API/network calls — this is designed as a self-contained demo/quickstart. Comments in each file note what a real implementation would query (a monitoring system, a CI/CD system, an alerting system like PagerDuty/Prometheus Alertmanager).
- **Resources** (`src/resources/*.ts`) are static runbooks: `paymentFailureRunbook`, `highCpuRunbook`, `kubernetesPodCrashRunbook`. Each exports a `Runbook` object (`{ uri, name, description, mimeType, content }`) with `uri` in the form `runbook://<slug>` and `content` as a plain-text troubleshooting guide. To add a new runbook, create a new file exporting a `Runbook` and add it to the `allRunbooks` array in `src/server.ts`.

### Adding a new tool

Follow the existing pattern: create `src/tools/<name>.ts` exporting a typed response interface and a pure function, then register it in `src/server.ts` with `server.registerTool`, defining the `inputSchema` with `zod` and wrapping the function's return value in a `{ content: [{ type: "text", text: JSON.stringify(result, null, 2) }] }` shape.

### Module system

The project uses ESM (`"type": "module"` in `package.json`) with `Node16` module resolution — relative imports in `.ts` source files must use `.js` extensions (e.g. `import { getServiceHealth } from "./tools/getServiceHealth.js"`).
