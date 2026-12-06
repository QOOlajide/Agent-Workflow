"use client";

import {
  useEffect,
  useState,
  useRef,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import { extractResume } from "@/lib/resume-extraction";
import { careerMetrics } from "@/lib/career-metrics";
import {
  Upload,
  FileText,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";

/** Where "Start my search" sends the user: the existing workflow canvas. */
const AFTER_ONBOARDING_PATH = "/workflow";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

const sampleRoles = [
  "Software Engineer",
  "Backend Engineer",
  "AI Engineer",
  "Data Engineer",
];
const workOptions = ["Remote", "Hybrid", "On-site"];
const levelOptions = [
  "Intern",
  "New grad",
  "Entry level",
  "Mid-level",
  "Senior",
];

function Pills({
  options,
  selected,
  onChange,
}: {
  options: string[];
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <div className="pills">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className="pill"
          aria-pressed={selected.includes(option)}
          onClick={() =>
            onChange(
              selected.includes(option)
                ? selected.filter((item) => item !== option)
                : [...selected, option]
            )
          }
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function OnboardingForm() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  // Set after mount (not during render) so the time-to-submit metric starts
  // when the form appears.
  const mountedAt = useRef<number | null>(null);

  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  const [resume, setResume] = useState<{
    name: string;
    sample: boolean;
    text?: string;
  } | null>(null);
  const [location, setLocation] = useState("");
  const [work, setWork] = useState<string[]>([]);
  const [sponsor, setSponsor] = useState("");
  const [levels, setLevels] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [extra, setExtra] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [adding, setAdding] = useState(false);
  const [profile, setProfile] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const uploadId = useRef(0);
  const [reading, setReading] = useState(false);
  function loadSample() {
    uploadId.current++;
    setReading(false);
    setProfile(false);
    setResume({ name: "Resume.pdf", sample: true });
    setRoles(sampleRoles.slice(0, 3));
    setError("");
    careerMetrics.resumeSelected("sample");
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const id = ++uploadId.current;
    event.target.value = "";
    setResume(null);
    setRoles([]);
    setProfile(false);
    setError("");
    setReading(false);

    const rejection =
      file.size === 0
        ? "empty"
        : !/\.pdf$/i.test(file.name)
          ? "type"
          : file.size > MAX_FILE_BYTES
            ? "size"
            : null;

    if (rejection) {
      careerMetrics.resumeRejected(rejection);
      setError("Choose a non-empty PDF up to 10 MB.");
      return;
    }

    setReading(true);
    try {
      const result = await extractResume(file);
      if (id !== uploadId.current) return;
      setResume({ name: file.name, sample: false, text: result.text });
      careerMetrics.resumeSelected("upload");
    } catch {
      if (id === uploadId.current) setError("Could not read this PDF resume. Choose another PDF and try again.");
    } finally {
      if (id === uploadId.current) setReading(false);
    }
  }

  function addRole() {
    const value = custom.trim();
    if (!value) return;

    setExtra((previous) => [...new Set([...previous, value])]);
    setRoles((previous) => [...new Set([...previous, value])]);
    setCustom("");
    setAdding(false);
    careerMetrics.customRoleAdded();
  }

  // Location is only required when at least one non-remote option is chosen.
  const ready =
    !!resume &&
    !!sponsor &&
    work.length > 0 &&
    levels.length > 0 &&
    roles.length > 0 &&
    (work.every((item) => item === "Remote") || !!location.trim());

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || pending) return;

    setPending(true);
    try {
      sessionStorage.setItem(
        "career-agent-demo-preferences",
        JSON.stringify({ location, work, sponsor, levels, roles })
      );
      careerMetrics.submitted({
        requiresSponsorship: sponsor === "Yes",
        workArrangementCount: work.length,
        levelCount: levels.length,
        roleCount: roles.length,
      });
      if (mountedAt.current !== null) {
        careerMetrics.timeToSubmit(performance.now() - mountedAt.current);
      }
      router.push(AFTER_ONBOARDING_PATH);
    } catch {
      careerMetrics.storageFailed();
      setError("Could not save demo preferences. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        ref={fileInput}
        type="file"
        accept=".pdf"
        onChange={handleUpload}
        className="sr-only"
        tabIndex={-1}
        aria-label="Resume file"
      />

      {!resume ? (
        <div className="upload glass">
          <span className="tile mx-auto mb-4">
            <Upload size={23} />
          </span>
          <h2 className="text-base font-semibold">Start with your resume</h2>
          <p className="muted text-sm mt-2">
            I&apos;ll use your experience to understand what you&apos;re
            looking for.
          </p>
          <button
            type="button"
            className="primary mt-5"
            onClick={() => fileInput.current?.click()}
          >
            {reading ? "Choose another resume" : "Upload resume"}
          </button>
          {reading && <p role="status">Reading your resume…</p>}
          <p className="muted text-xs mt-3">PDF · Up to 10 MB</p>
          <button
            type="button"
            className="text-link mt-3"
            onClick={loadSample}
          >
            Preview with a sample resume
          </button>
        </div>
      ) : (
        <>
          <div className="resume glass">
            <span className="tile shrink-0">
              <FileText size={23} />
            </span>
            <div className="flex-1 min-w-0">
              <strong className="text-sm break-all">{resume.name}</strong>
              <p className="flex gap-1 items-center text-xs text-[#46704d] mt-1">
                <Check size={14} />
                {resume.sample
                  ? "Successfully imported (sample)"
                  : "Text successfully extracted"}
              </p>
              <p className="muted text-xs mt-1">
                {resume.sample
                  ? "3 experiences · 4 projects · 18 skills"
                  : "Extracted locally; semantic parsing pending"}
              </p>
            </div>
            {(
              <button
                type="button"
                className="text-link"
                aria-expanded={profile}
                onClick={() => setProfile(!profile)}
              >
                {resume.sample ? "Edit profile" : "View extracted text"}
              </button>
            )}
            <button
              type="button"
              className="text-link"
              onClick={() => fileInput.current?.click()}
            >
              Replace
            </button>
          </div>

          {profile && !resume.sample && <pre className="detail whitespace-pre-wrap break-words">{resume.text}</pre>}
          {profile && resume.sample && (
            <div className="detail">
              <strong>Sample imported profile</strong>
              <p className="muted mt-2">
                Python, TypeScript, React, FastAPI, PostgreSQL and REST APIs.
                Profile editing is not connected.
              </p>
            </div>
          )}

          <div className="preferences">
            <fieldset>
              <legend>Where are you willing to work?</legend>
              <label className="sr-only" htmlFor="location">
                Preferred location
              </label>
              <input
                id="location"
                className="field mb-3"
                placeholder="e.g. New York City"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
              <Pills
                options={workOptions}
                selected={work}
                onChange={setWork}
              />
            </fieldset>

            <fieldset>
              <legend>Do you require sponsorship?</legend>
              <div className="flex gap-6 text-sm">
                {["Yes", "No"].map((value) => (
                  <label key={value} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="sponsorship"
                      value={value}
                      checked={sponsor === value}
                      onChange={() => setSponsor(value)}
                      required
                    />
                    {value}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>Career level</legend>
              <p className="hint">Select all that apply.</p>
              <Pills
                options={levelOptions}
                selected={levels}
                onChange={setLevels}
              />
            </fieldset>

            <fieldset>
              <legend>Career objectives</legend>
              <p className="hint flex items-center gap-1">
                <Sparkles size={12} />
                {resume.sample
                  ? "Suggested from your sample resume."
                  : "Choose your target roles."}
              </p>
              <Pills
                options={[...new Set([...sampleRoles, ...extra])]}
                selected={roles}
                onChange={setRoles}
              />
              {adding ? (
                <div className="flex gap-2 mt-3">
                  <input
                    aria-label="New role"
                    className="field"
                    value={custom}
                    onChange={(event) => setCustom(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addRole();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="text-link"
                    onClick={addRole}
                  >
                    Add
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="text-link mt-3"
                  onClick={() => setAdding(true)}
                >
                  + Add another role
                </button>
              )}
            </fieldset>
          </div>
        </>
      )}

      {error && (
        <p role="alert" className="text-red-800 text-sm mt-3">
          {error}
        </p>
      )}

      <div className="activation">
        <h2>Ready when you are.</h2>
        <p className="muted text-sm mt-3">
          I&apos;ll find the right opportunities and start preparing your
          applications.
        </p>
        <button
          className="primary start"
          type="submit"
          disabled={!ready || pending}
        >
          {pending ? "Continuing…" : "Start my search"}
          <ArrowRight size={21} />
        </button>
        <p className="muted text-xs">
          I&apos;ll find opportunities, prepare your applications and help
          you stand out.
        </p>
        <p className="muted text-xs mt-2">
          Prototype: no resume is transmitted and no real search is started.
        </p>
      </div>
    </form>
  );
}
