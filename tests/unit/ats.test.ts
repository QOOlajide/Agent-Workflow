/// <reference types="jest" />
import { describe, expect, test } from "@jest/globals";
import { normalize, type Board } from "../../src/lib/job-discovery/ats";

const board: Board = {
  ats: "greenhouse",
  slug: "stripe",
};

const rawJob = {
  id: 8332467,
  title: "Account Executive, AI Sales",
  company_name: "Stripe",
  absolute_url: "https://stripe.com/jobs/search?gh_jid=8332467",
  location: { name: "San Francisco, CA" },
  first_published: "2026-11-06T10:32:55-05:00",
  updated_at: "2026-11-19T12:12:30-05:00",
};

describe("Greenhouse normalization", () => {
  test("maps first_published to postedAt", () => {
    const jobs = normalize(board, { jobs: [rawJob] });

    expect(jobs[0].postedAt).not.toBeNull();
    expect(jobs[0].postedAt).toBe(
      "2026-11-06T15:32:55.000Z"
    );
  });

  test("handles missing publication date", () => {
    const jobs = normalize(board, {
      jobs: [{ ...rawJob, first_published: undefined }],
    });

    expect(jobs[0].postedAt).toBeNull();
  });

  test("handles invalid publication date", () => {
    const jobs = normalize(board, {
      jobs: [{ ...rawJob, first_published: "invalid" }],
    });

    expect(jobs[0].postedAt).toBeNull();
  });

  test("uses company name returned by Greenhouse", () => {
    const jobs = normalize(board, { jobs: [rawJob] });

    expect(jobs[0].company).toBe("Stripe");
  });

  test("falls back to slug when company name is missing", () => {
    const jobs = normalize(board, {
      jobs: [{ ...rawJob, company_name: undefined }],
    });

    expect(jobs[0].company).toBe("stripe");
  });
});