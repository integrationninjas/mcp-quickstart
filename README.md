# DevOps Incident Response MCP Server

A Model Context Protocol (MCP) server that provides DevOps incident response knowledge and troubleshooting capabilities.

This project lives in the [`devops-incident-mcp/`](devops-incident-mcp/) directory on this branch (`devops-incident-mcp-workshop`, part of [integrationninjas/mcp-quickstart](https://github.com/integrationninjas/mcp-quickstart)). All commands below assume you've `cd`'d into that directory first.

## Features

### MCP Resources (Runbooks)

| URI | Title |
|-----|-------|
| `runbook://payment-failure` | Payment Failure Investigation Runbook |
| `runbook://high-cpu` | High CPU Troubleshooting Runbook |
| `runbook://kubernetes-pod-crash` | Kubernetes Pod Crash Investigation |

### MCP Tools

| Tool | Description |
|------|-------------|
| `get_service_health` | Returns current operational health metrics for a service |
| `get_recent_deployments` | Returns the most recent deployment details for a service |
| `get_active_alerts` | Returns active monitoring alerts currently affecting a service |
| `get_service_logs` | Returns recent log entries for a service |

## Prerequisites

- Node.js 18 or higher
- npm 9 or higher

## Setup

1. Move into the project directory:

```bash
cd devops-incident-mcp
```

2. Install dependencies:

```bash
npm install
```

3. Build the project:

```bash
npm run build
```

## Running the Server

### Production (after build)

```bash
npm start
```

### Development (using tsx, no build step required)

```bash
npm run dev
```

The server communicates over **stdio** using the MCP protocol and is designed to be used with any MCP-compatible client (e.g. Claude Desktop, Cursor, etc.).

## Configuring with Claude Desktop

Add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "devops-incident-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/devops-incident-mcp/dist/server.js"]
    }
  }
}
```

## Project Structure

```
mcp-quickstart/                              # repo root (this branch: devops-incident-mcp-workshop)
├── README.md                                # you are here
└── devops-incident-mcp/
    ├── src/
    │   ├── server.ts                        # Main entry point
    │   ├── tools/
    │   │   ├── getServiceHealth.ts          # Service health tool
    │   │   ├── getRecentDeployments.ts      # Deployment history tool
    │   │   ├── getActiveAlerts.ts           # Active alerts tool
    │   │   ├── getServiceLogs.ts            # Service logs tool
    │   │   └── getServiceLogs.test.ts       # Service logs tool tests (vitest)
    │   └── resources/
    │       ├── paymentFailureRunbook.ts     # Payment failure runbook
    │       ├── highCpuRunbook.ts            # High CPU runbook
    │       └── kubernetesPodCrashRunbook.ts # Kubernetes pod crash runbook
    ├── .claude/                             # Claude Code project setup (skill, agents, hooks)
    ├── CLAUDE.md                            # Architecture reference for Claude Code
    ├── package.json
    ├── tsconfig.json
    └── .gitignore
```

## Tool Usage Examples

### get_service_health

```json
{ "service": "payments" }
```

Response:
```json
{
  "service": "payments",
  "status": "degraded",
  "error_rate": "12%",
  "latency": "450ms",
  "healthy_instances": 3,
  "total_instances": 5
}
```

### get_recent_deployments

```json
{ "service": "payments" }
```

Response:
```json
{
  "service": "payments",
  "version": "v2.3.1",
  "deployed_by": "platform-team",
  "deployed_at": "20 minutes ago",
  "status": "successful"
}
```

### get_active_alerts

```json
{ "service": "payments" }
```

Response:
```json
{
  "service": "payments",
  "alerts": [
    { "severity": "critical", "message": "Error rate above threshold" },
    { "severity": "warning", "message": "Latency increased by 40%" }
  ]
}
```

### get_service_logs

```json
{ "service": "payments" }
```

Response:
```json
{
  "service": "payments",
  "logs": [
    { "timestamp": "2026-07-17T10:42:03Z", "level": "error", "message": "Transaction timeout connecting to payment gateway" },
    { "timestamp": "2026-07-17T10:41:58Z", "level": "warn", "message": "Database query latency exceeded 400ms" },
    { "timestamp": "2026-07-17T10:40:12Z", "level": "error", "message": "Failed to process charge: gateway returned 503" }
  ]
}
```
