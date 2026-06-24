export interface Runbook {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
  content: string;
}

export const paymentFailureRunbook: Runbook = {
  uri: "runbook://payment-failure",
  name: "Payment Failure Investigation Runbook",
  description:
    "Step-by-step troubleshooting guide for payment service outages and transaction failures.",
  mimeType: "text/plain",
  content: `Payment Failure Investigation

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
- Recent deployment regressions`,
};
