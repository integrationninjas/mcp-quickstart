# MCP Quickstart

A collection of **Model Context Protocol (MCP)** server implementations built for learning, experimentation, and production use.

Each project lives in its own branch and can be explored independently.

---

## Projects

| Branch | Project | Description |
|--------|---------|-------------|
| [`devops-incident-mcp`](https://github.com/integrationninjas/mcp-quickstart/tree/devops-incident-mcp) | DevOps Incident Response MCP | MCP server exposing incident runbooks as resources and operational tools (service health, deployments, alerts) |
| [`devops-incident-mcp-v2`](https://github.com/integrationninjas/mcp-quickstart/tree/devops-incident-mcp-v2) | DevOps Incident Response MCP (Claude Code workshop) | Adds a `get_service_logs` tool with tests, plus a Claude Code project setup (skill, sub-agents, hooks) built on top of the base project |

---

## What is MCP?

The **Model Context Protocol (MCP)** is an open standard that lets you connect AI models to external tools, data sources, and services in a structured way.

- **Resources** — expose read-only data (documents, runbooks, configs)
- **Tools** — expose callable functions (API calls, queries, actions)
- **Prompts** — expose reusable prompt templates

Learn more at [modelcontextprotocol.io](https://modelcontextprotocol.io)
