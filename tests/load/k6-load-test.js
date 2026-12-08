/**
 * K6 LOAD TESTING SCRIPT
 *
 * Installation:
 *   - Mac: brew install k6
 *   - Windows: choco install k6
 *   - Linux: https://k6.io/docs/getting-started/installation/
 *
 * Usage:
 *   k6 run tests/load/k6-load-test.js
 *
 * With more users:
 *   k6 run --vus 50 --duration 60s tests/load/k6-load-test.js
 */

import http from "k6/http";
import { check, sleep, group } from "k6";
import { Trend, Rate, Counter } from "k6/metrics";

const ingestLatency = new Trend("ingest_latency");
const apiErrors = new Counter("api_errors");
const successRate = new Rate("success_rate");

export const options = {
  stages: [
    { duration: "10s", target: 5 },
    { duration: "30s", target: 10 },
    { duration: "10s", target: 20 },
    { duration: "10s", target: 5 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    http_req_failed: ["rate<0.05"],
  },
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

export default function () {
  group("Workflow ingest (paste text)", function () {
    const payload = JSON.stringify({
      text: "Software Engineer\nExample Co\nRemote\nBuild APIs with TypeScript.",
      title: "Software Engineer",
      company: "Example Co",
      location: "Remote",
    });

    const params = {
      headers: { "Content-Type": "application/json" },
      timeout: "30s",
    };

    const startTime = Date.now();
    const response = http.post(
      `${BASE_URL}/api/workflow/ingest`,
      payload,
      params
    );
    ingestLatency.add(Date.now() - startTime);

    const success = check(response, {
      "status is 200": (r) => r.status === 200,
      "response has data": (r) => {
        try {
          return JSON.parse(r.body).success === true;
        } catch {
          return false;
        }
      },
      "response time < 2s": (r) => r.timings.duration < 2000,
    });

    successRate.add(success ? 1 : 0);
    if (!success) apiErrors.add(1);
  });

  group("Metrics endpoint", function () {
    const response = http.get(`${BASE_URL}/api/metrics`, { timeout: "10s" });
    check(response, {
      "metrics status 200": (r) => r.status === 200,
    });
  });

  sleep(1);
}
