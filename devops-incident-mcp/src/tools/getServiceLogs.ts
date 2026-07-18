export interface LogEntry {
  timestamp: string;
  level: "error" | "warn" | "info";
  message: string;
}

export interface ServiceLogsResponse {
  service: string;
  logs: LogEntry[];
}

/**
 * Returns mocked recent log entries for a service.
 * In a real implementation this would query a log aggregation system such as Datadog or Loki.
 */
export function getServiceLogs(service: string): ServiceLogsResponse {
  // Mocked data — different behaviour per known service
  const mockData: Record<string, ServiceLogsResponse> = {
    payments: {
      service: "payments",
      logs: [
        {
          timestamp: "2026-07-17T10:42:03Z",
          level: "error",
          message: "Transaction timeout connecting to payment gateway",
        },
        {
          timestamp: "2026-07-17T10:41:58Z",
          level: "warn",
          message: "Database query latency exceeded 400ms",
        },
        {
          timestamp: "2026-07-17T10:40:12Z",
          level: "error",
          message: "Failed to process charge: gateway returned 503",
        },
      ],
    },
    auth: {
      service: "auth",
      logs: [
        {
          timestamp: "2026-07-17T10:39:50Z",
          level: "info",
          message: "Token refresh completed successfully",
        },
      ],
    },
    api: {
      service: "api",
      logs: [
        {
          timestamp: "2026-07-17T10:44:21Z",
          level: "info",
          message: "Request rate within normal range",
        },
      ],
    },
  };

  const lowerService = service.toLowerCase();

  if (lowerService in mockData) {
    return mockData[lowerService];
  }

  // Default mock response for unknown services
  return {
    service,
    logs: [],
  };
}
