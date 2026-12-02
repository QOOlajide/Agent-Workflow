import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  /* config options here */
  // Note: 'output: standalone' is for Docker/containerized deployments only
  // AWS Amplify doesn't need this setting
};

export default withSentryConfig(nextConfig, {
  org: "deen-dynamics",
  project: "agent-workflow",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // Auth token enables readable production stack traces (set in CI/CD)
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Upload dependency source maps so framework (React/Next) frames are readable
  widenClientFileUpload: true,
});
