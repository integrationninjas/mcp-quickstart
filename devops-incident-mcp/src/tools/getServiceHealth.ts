export interface ServiceHealthResponse {
  service: string;
  status: string;
  error_rate: string;
  latency: string;
  healthy_instances: number;
  total_instances: number;
}

/**
 * Returns mocked current operational health metrics for a service.
 * In a real implementation this would query a monitoring system.
 */
export function getServiceHealth(service: string): ServiceHealthResponse {
  // Mocked data — different behaviour per known service
  const mockData: Record<string, ServiceHealthResponse> = {
    payments: {
      service: "payments",
      status: "degraded",
      error_rate: "12%",
      latency: "450ms",
      healthy_instances: 3,
      total_instances: 5,
    },
    auth: {
      service: "auth",
      status: "healthy",
      error_rate: "0.1%",
      latency: "45ms",
      healthy_instances: 4,
      total_instances: 4,
    },
    api: {
      service: "api",
      status: "healthy",
      error_rate: "0.5%",
      latency: "120ms",
      healthy_instances: 6,
      total_instances: 6,
    },
  };

  const lowerService = service.toLowerCase();

  if (lowerService in mockData) {
    return mockData[lowerService];
  }

  // Default mock response for unknown services
  return {
    service,
    status: "healthy",
    error_rate: "0.2%",
    latency: "95ms",
    healthy_instances: 3,
    total_instances: 3,
  };
}
