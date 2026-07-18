import { describe, expect, it } from "vitest";
import { getServiceLogs, type LogEntry } from "./getServiceLogs.js";

const LOG_LEVELS = ["error", "warn", "info"] as const;

function assertWellFormedLogEntry(entry: LogEntry) {
  expect(typeof entry.timestamp).toBe("string");
  expect(entry.timestamp.length).toBeGreaterThan(0);
  expect(LOG_LEVELS).toContain(entry.level);
  expect(typeof entry.message).toBe("string");
  expect(entry.message.length).toBeGreaterThan(0);
}

describe("getServiceLogs", () => {
  describe("happy paths — known services", () => {
    it("returns the exact expected logs for payments", () => {
      const result = getServiceLogs("payments");

      expect(result).toEqual({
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
      });
    });

    it("returns the exact expected logs for auth", () => {
      const result = getServiceLogs("auth");

      expect(result).toEqual({
        service: "auth",
        logs: [
          {
            timestamp: "2026-07-17T10:39:50Z",
            level: "info",
            message: "Token refresh completed successfully",
          },
        ],
      });
    });

    it("returns the exact expected logs for api", () => {
      const result = getServiceLogs("api");

      expect(result).toEqual({
        service: "api",
        logs: [
          {
            timestamp: "2026-07-17T10:44:21Z",
            level: "info",
            message: "Request rate within normal range",
          },
        ],
      });
    });
  });

  describe("case-insensitivity", () => {
    it("treats an uppercase service name the same as lowercase", () => {
      expect(getServiceLogs("PAYMENTS")).toEqual(getServiceLogs("payments"));
    });

    it("treats a mixed-case service name the same as lowercase", () => {
      expect(getServiceLogs("Auth")).toEqual(getServiceLogs("auth"));
      expect(getServiceLogs("Api")).toEqual(getServiceLogs("api"));
    });

    it("preserves the known service's canonical lowercase name in the response, regardless of input casing", () => {
      const result = getServiceLogs("PAYMENTS");
      expect(result.service).toBe("payments");
    });
  });

  describe("unknown service fallback", () => {
    it("echoes back the exact (non-lowercased) input service name with an empty logs array", () => {
      const result = getServiceLogs("some-unknown-service");

      expect(result).toEqual({
        service: "some-unknown-service",
        logs: [],
      });
    });

    it("does not throw for an unrecognized service name", () => {
      expect(() => getServiceLogs("totally-made-up")).not.toThrow();
    });

    it("preserves original casing of an unknown service in the echoed response", () => {
      const result = getServiceLogs("Some-UNKNOWN-Service");
      expect(result.service).toBe("Some-UNKNOWN-Service");
      expect(result.logs).toEqual([]);
    });

    it("handles an empty string service name via the fallback branch", () => {
      const result = getServiceLogs("");
      expect(result).toEqual({ service: "", logs: [] });
    });
  });

  describe("response shape", () => {
    it("every LogEntry for every known service has a well-formed timestamp, level, and message", () => {
      for (const service of ["payments", "auth", "api"]) {
        const result = getServiceLogs(service);
        expect(result.logs.length).toBeGreaterThan(0);
        for (const entry of result.logs) {
          assertWellFormedLogEntry(entry);
        }
      }
    });

    it("always returns a ServiceLogsResponse with a service string and a logs array", () => {
      for (const service of ["payments", "auth", "api", "unknown-service"]) {
        const result = getServiceLogs(service);
        expect(typeof result.service).toBe("string");
        expect(Array.isArray(result.logs)).toBe(true);
      }
    });
  });
});
