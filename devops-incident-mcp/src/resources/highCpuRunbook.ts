import type { Runbook } from "./paymentFailureRunbook.js";

export const highCpuRunbook: Runbook = {
  uri: "runbook://high-cpu",
  name: "High CPU Troubleshooting Runbook",
  description:
    "Guide for investigating CPU spikes and resource utilization issues.",
  mimeType: "text/plain",
  content: `High CPU Troubleshooting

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
- Memory pressure`,
};
