import * as Sentry from "@sentry/nextjs";

/**
 * Frontend metrics for the career onboarding flow.
 *
 * Rules for every metric here:
 * - Attributes are fixed, enum-like values or counts. Never send free text
 *   (location, role names typed by the user, file names, or resume content).
 * - Sentry metrics are only captured when this runs in the browser with the
 *   SDK initialised, so calls are safe in tests where Sentry is disabled.
 */

type Attributes = Record<string, string | number | boolean>;

function count(name: string, attributes?: Attributes) {
  Sentry.metrics.count(name, 1, { attributes });
}

export const careerMetrics = {
  /** A file was rejected before any upload-side work happened. */
  resumeRejected(reason: "empty" | "type" | "size") {
    count("career.onboarding.resume_rejected", { reason });
  },

  /** The user moved past the upload step with a resume. */
  resumeSelected(source: "upload" | "sample") {
    count("career.onboarding.resume_selected", { source });
  },

  /** A typed role was added to the list. */
  customRoleAdded() {
    count("career.onboarding.custom_role_added");
  },

  /** Preferences were saved and the user was sent to the workflow. */
  submitted(summary: {
    requiresSponsorship: boolean;
    workArrangementCount: number;
    levelCount: number;
    roleCount: number;
  }) {
    count("career.onboarding.submitted", {
      requires_sponsorship: summary.requiresSponsorship,
      work_arrangement_count: summary.workArrangementCount,
      level_count: summary.levelCount,
      role_count: summary.roleCount,
    });
  },

  /**
   * Milliseconds from the form mounting to a successful submit. This includes
   * the time the user spends answering, so it measures friction in the flow,
   * not page speed. Page speed is covered by Web Vitals.
   */
  timeToSubmit(ms: number) {
    Sentry.metrics.distribution("career.onboarding.time_to_submit", ms, {
      unit: "millisecond",
    });
  },

  /** sessionStorage rejected the write (for example, storage is disabled). */
  storageFailed() {
    count("career.onboarding.storage_failed");
  },
};
