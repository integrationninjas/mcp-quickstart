import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Resources
import { paymentFailureRunbook } from "./resources/paymentFailureRunbook.js";
import { highCpuRunbook } from "./resources/highCpuRunbook.js";
import { kubernetesPodCrashRunbook } from "./resources/kubernetesPodCrashRunbook.js";

// Tools
import { getServiceHealth } from "./tools/getServiceHealth.js";
import { getRecentDeployments } from "./tools/getRecentDeployments.js";
import { getActiveAlerts } from "./tools/getActiveAlerts.js";
import { getServiceLogs } from "./tools/getServiceLogs.js";

// ---------------------------------------------------------------------------
// Server setup
// ---------------------------------------------------------------------------

const server = new McpServer({
  name: "devops-incident-mcp",
  version: "1.0.0",
});

// ---------------------------------------------------------------------------
// Register MCP Resources (individual runbooks)
// ---------------------------------------------------------------------------

const allRunbooks = [
  paymentFailureRunbook,
  highCpuRunbook,
  kubernetesPodCrashRunbook,
];

for (const runbook of allRunbooks) {
  server.registerResource(
    runbook.name,
    runbook.uri,
    {
      description: runbook.description,
      mimeType: runbook.mimeType,
    },
    async () => ({
      contents: [
        {
          uri: runbook.uri,
          mimeType: runbook.mimeType,
          text: runbook.content,
        },
      ],
    })
  );
}

// ---------------------------------------------------------------------------
// Register MCP Tools
// ---------------------------------------------------------------------------

server.registerTool(
  "get_service_health",
  {
    description:
      "Returns current operational health metrics for a service including status, error rate, latency, and instance availability.",
    inputSchema: {
      service: z
        .string()
        .describe(
          "The name of the service to check health for (e.g. payments, auth, api)"
        ),
    },
  },
  async ({ service }) => {
    const result = getServiceHealth(service);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "get_recent_deployments",
  {
    description:
      "Returns the most recent deployment details for a service.",
    inputSchema: {
      service: z
        .string()
        .describe(
          "The name of the service to retrieve deployment history for (e.g. payments, auth, api)"
        ),
    },
  },
  async ({ service }) => {
    const result = getRecentDeployments(service);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "get_active_alerts",
  {
    description:
      "Returns active monitoring alerts currently affecting a service.",
    inputSchema: {
      service: z
        .string()
        .describe(
          "The name of the service to retrieve active alerts for (e.g. payments, auth, api)"
        ),
    },
  },
  async ({ service }) => {
    const result = getActiveAlerts(service);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "get_service_logs",
  {
    description:
      "Returns recent log entries for a service, including timestamp, severity level, and message.",
    inputSchema: {
      service: z
        .string()
        .describe(
          "The name of the service to retrieve recent logs for (e.g. payments, auth, api)"
        ),
    },
  },
  async ({ service }) => {
    const result = getServiceLogs(service);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("DevOps Incident Response MCP Server started successfully.");
}

main().catch((err: unknown) => {
  console.error("Fatal error starting MCP server:", err);
  process.exit(1);
});
