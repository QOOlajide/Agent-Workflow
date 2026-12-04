"use client";

import { useState } from "react";
import { Check, BookOpen, MessageSquare } from "lucide-react";

const stages = ["Discover", "Prepare", "Differentiate"] as const;

const discoverPoints = [
  "Python and REST APIs",
  "PostgreSQL and distributed systems",
  "Remote work arrangement",
  "Early-career eligibility",
];

export function ProductDemo() {
  const [stage, setStage] = useState<(typeof stages)[number]>("Discover");

  return (
    <section id="product-demo" className="demo-section">
      <p className="eyebrow">Meet your career agent</p>
      <h2>See what your agent can do.</h2>
      <p className="muted mt-3">
        From finding your next opportunity to helping you stand out.
      </p>

      <div
        className="segments"
        role="group"
        aria-label="Product demonstration"
      >
        {stages.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={stage === name}
            onClick={() => setStage(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="preview glass">
        <div className="flex items-center gap-3 border-b border-[#edf0e9] pb-4">
          <span className="tile font-serif text-2xl">N</span>
          <div className="flex-1">
            <strong className="text-sm">Backend Software Engineer</strong>
            <p className="muted text-xs mt-1">
              Example company · Remote · Full-time
            </p>
          </div>
          <span className="match">92% match</span>
        </div>

        <div className="demo-panel" aria-live="polite">
          {stage === "Discover" && (
            <>
              <h3>I found an opportunity for you.</h3>
              <p className="muted text-sm">
                This role aligns with your backend experience, technical
                skills and work preferences.
              </p>
              <ul className="my-4 space-y-3">
                {discoverPoints.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-sm">
                    <Check size={16} className="text-[#64836b]" />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="detail bg-[#eff2e9]">
                I&apos;ve identified the relevant requirements. Let&apos;s
                prepare your application.
              </div>
            </>
          )}

          {stage === "Prepare" && (
            <>
              <h3>Let&apos;s make your experience count.</h3>
              <p className="muted text-sm">
                Requirement: Experience building reliable backend APIs.
              </p>
              <div className="detail">
                <small>ORIGINAL RESUME BULLET</small>
                Developed backend APIs using Python.
                <hr className="my-3 border-[#e4e8df]" />
                <small>TAILORED RESUME BULLET</small>
                Built and tested REST APIs using Python and FastAPI,
                implementing input validation and timeout handling to improve
                service reliability.
              </div>
              <p className="flex items-center gap-2 mt-4 text-sm">
                <Check size={16} />
                Tailored resume ready for review
              </p>
            </>
          )}

          {stage === "Differentiate" && (
            <>
              <h3>Here&apos;s how you could stand out.</h3>
              <p className="muted text-sm">
                A personalized approach beyond submitting your resume.
              </p>
              <div className="detail">
                <strong className="flex gap-2 items-center">
                  <BookOpen size={16} />
                  Explore their engineering work
                </strong>
                <p className="muted mt-2">
                  Read the company&apos;s article about handling traffic
                  spikes and connect it to your API load-testing experience.
                </p>
              </div>
              <div className="detail">
                <strong className="flex gap-2 items-center">
                  <MessageSquare size={16} />
                  Start a meaningful conversation
                </strong>
                <p className="muted mt-2">
                  I&apos;ve prepared an outreach message connecting your
                  experience to their engineering challenges.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <p className="muted text-xs mt-4">
        Interactive product preview · Sample data
      </p>
    </section>
  );
}
