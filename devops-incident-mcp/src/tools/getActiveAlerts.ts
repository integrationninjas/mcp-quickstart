export interface Alert {
  severity: "critical" | "warning" | "info";
  message: string;
}

export interface ActiveAlertsResponse {
  service: string;
  alerts: Alert[];
}

/**
 * Returns mocked active monitoring alerts for a service.
 * In a real implementation this would query an alerting system such as PagerDuty or Prometheus Alertmanager.
 */
export function getActiveAlerts(service: string): ActiveAlertsResponse {
  const mockData: Record<string, ActiveAlertsResponse> = {
    payments: {
      service: "payments",
      alerts: [
        {
          severity: "critical",
          message: "Error rate above threshold",
        },
        {
          severity: "warning",
          message: "Latency increased by 40%",
        },
      ],
    },
    auth: {
      service: "auth",
      alerts: [],
    },
    api: {
      service: "api",
      alerts: [
        {
          severity: "info",
          message: "Traffic increased by 15% — within normal range",
        },
      ],
    },
  };

  const lowerService = service.toLowerCase();

  if (lowerService in mockData) {
    return mockData[lowerService];
  }

  // Default: no active alerts for unknown services
  return {
    service,
    alerts: [],
  };
}
