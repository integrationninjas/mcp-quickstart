export interface DeploymentResponse {
  service: string;
  version: string;
  deployed_by: string;
  deployed_at: string;
  status: string;
}

/**
 * Returns mocked recent deployment details for a service.
 * In a real implementation this would query a CI/CD system.
 */
export function getRecentDeployments(service: string): DeploymentResponse {
  const mockData: Record<string, DeploymentResponse> = {
    payments: {
      service: "payments",
      version: "v2.3.1",
      deployed_by: "platform-team",
      deployed_at: "20 minutes ago",
      status: "successful",
    },
    auth: {
      service: "auth",
      version: "v1.8.4",
      deployed_by: "security-team",
      deployed_at: "2 hours ago",
      status: "successful",
    },
    api: {
      service: "api",
      version: "v3.1.0",
      deployed_by: "backend-team",
      deployed_at: "1 day ago",
      status: "successful",
    },
  };

  const lowerService = service.toLowerCase();

  if (lowerService in mockData) {
    return mockData[lowerService];
  }

  // Default mock response for unknown services
  return {
    service,
    version: "v1.0.0",
    deployed_by: "devops-team",
    deployed_at: "3 days ago",
    status: "successful",
  };
}
