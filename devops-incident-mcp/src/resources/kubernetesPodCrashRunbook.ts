import type { Runbook } from "./paymentFailureRunbook.js";

export const kubernetesPodCrashRunbook: Runbook = {
  uri: "runbook://kubernetes-pod-crash",
  name: "Kubernetes Pod Crash Investigation",
  description:
    "Guide for troubleshooting pod crashes and restart loops in Kubernetes.",
  mimeType: "text/plain",
  content: `Kubernetes Pod Crash Investigation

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
- Invalid configuration`,
};
