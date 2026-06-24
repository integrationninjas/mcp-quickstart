# DevOps Incident Response MCP Server Specification

## Objective

Build an MCP (Model Context Protocol) server that provides DevOps incident response knowledge and troubleshooting capabilities.

The server should expose:

* Incident response runbooks as MCP Resources
* Service health and operational information as MCP Tools

All data may be mocked or hardcoded.

---

# Technology Requirements

* Node.js
* TypeScript
* Official MCP SDK

---

# Project Structure

```text
devops-incident-mcp/

├── src/
│   ├── server.ts
│   │
│   ├── tools/
│   │   ├── getServiceHealth.ts
│   │   ├── getRecentDeployments.ts
│   │   └── getActiveAlerts.ts
│   │
│   └── resources/
│       ├── paymentFailureRunbook.ts
│       ├── highCpuRunbook.ts
│       └── kubernetesPodCrashRunbook.ts
│
├── package.json
├── tsconfig.json
├── README.md
└── .gitignore
```

---

# MCP Resources

## Resource

### URI

```text
runbook://payment-failure
```

### Title

```text
Payment Failure Investigation Runbook
```

### Description

```text
Step-by-step troubleshooting guide for payment service outages and transaction failures.
```

### Content

```text
Payment Failure Investigation

When users report payment failures:

1. Verify payment gateway connectivity.
2. Check application error logs.
3. Review database latency metrics.
4. Verify recent deployments.
5. Check service error rates.
6. Roll back if deployment introduced failures.
7. Escalate to the payments team if issue persists.

Recommended Commands

- kubectl logs deployment/payment-service
- kubectl describe deployment payment-service
- kubectl get pods

Common Causes

- Invalid API credentials
- Database latency
- Network connectivity issues
- Recent deployment regressions
```

---

## Resource

### URI

```text
runbook://high-cpu
```

### Title

```text
High CPU Troubleshooting Runbook
```

### Description

```text
Guide for investigating CPU spikes and resource utilization issues.
```

### Content

```text
High CPU Troubleshooting

1. Check recent deployments.
2. Inspect traffic spikes.
3. Review container resource usage.
4. Check database query performance.
5. Verify background jobs.
6. Identify runaway processes.
7. Scale horizontally if required.

Recommended Commands

- kubectl top pods
- kubectl top nodes
- top
- htop

Common Causes

- Traffic spikes
- Infinite loops
- Heavy database queries
- Memory pressure
```

---

## Resource

### URI

```text
runbook://kubernetes-pod-crash
```

### Title

```text
Kubernetes Pod Crash Investigation
```

### Description

```text
Guide for troubleshooting pod crashes and restart loops in Kubernetes.
```

### Content

```text
Kubernetes Pod Crash Investigation

1. Describe the pod.
2. Check restart count.
3. Review pod events.
4. Inspect container logs.
5. Check resource limits.
6. Verify image version.
7. Review recent deployments.

Recommended Commands

- kubectl describe pod
- kubectl logs
- kubectl get events

Common Causes

- OOMKilled
- CrashLoopBackOff
- Failed liveness probe
- Invalid configuration
```

---

# MCP Tools

## Tool

### Name

```text
get_service_health
```

### Description

```text
Returns current operational health metrics for a service including status, error rate, latency, and instance availability.
```

### Input Schema

```json
{
  "service": "string"
}
```

### Response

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

---

## Tool

### Name

```text
get_recent_deployments
```

### Description

```text
Returns the most recent deployment details for a service.
```

### Input Schema

```json
{
  "service": "string"
}
```

### Response

```json
{
  "service": "payments",
  "version": "v2.3.1",
  "deployed_by": "platform-team",
  "deployed_at": "20 minutes ago",
  "status": "successful"
}
```

---

## Tool

### Name

```text
get_active_alerts
```

### Description

```text
Returns active monitoring alerts currently affecting a service.
```

### Input Schema

```json
{
  "service": "string"
}
```

### Response

```json
{
  "service": "payments",
  "alerts": [
    {
      "severity": "critical",
      "message": "Error rate above threshold"
    },
    {
      "severity": "warning",
      "message": "Latency increased by 40%"
    }
  ]
}
```

---

# MCP Server Requirements

The server must:

* Use the official MCP SDK.
* Register all resources during startup.
* Register all tools during startup.
* Support MCP resource discovery.
* Support MCP tool discovery.
* Support MCP resource reads.
* Support MCP tool invocation.
* Use descriptive titles and descriptions for all resources and tools.
* Return structured JSON responses from all tools.
* Organize tools and resources into separate modules.
* Follow TypeScript best practices.
* Include proper error handling.
* Include a README with setup and execution instructions.
* Be compatible with MCP clients supporting the official protocol.

---

# Expected MCP Resources

```text
runbook://payment-failure
runbook://high-cpu
runbook://kubernetes-pod-crash
```

---

# Expected MCP Tools

```text
get_service_health
get_recent_deployments
get_active_alerts
```