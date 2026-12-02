"use client";

import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import {
  FileText,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const workArrangements = ["Remote", "Hybrid", "On-site"];

const careerLevels = [
  "Intern",
  "New grad",
  "Entry level",
  "Mid-level",
  "Senior",
];

const suggestedRoles = [
  "Software Engineer",
  "Backend Engineer",
  "AI Engineer",
  "Data Engineer",
];

export default function OnboardingPage() {
  const [location, setLocation] = useState("New York City");

  const [sponsorship, setSponsorship] = useState<
    "yes" | "no" | ""
  >("");

  const [arrangements, setArrangements] = useState<string[]>([
    "Remote",
    "Hybrid",
  ]);

  const [levels, setLevels] = useState<string[]>([
    "Intern",
    "New grad",
  ]);

  const [roles, setRoles] = useState<string[]>([
    "Software Engineer",
    "Backend Engineer",
    "AI Engineer",
  ]);

  const [availableRoles, setAvailableRoles] =
    useState(suggestedRoles);

  const [addingRole, setAddingRole] = useState(false);
  const [customRole, setCustomRole] = useState("");

  function toggleSelection(
    value: string,
    setter: Dispatch<SetStateAction<string[]>>
  ) {
    setter((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  }

  function addRole() {
    const role = customRole.trim();

    if (!role) return;

    setAvailableRoles((previous) =>
      previous.includes(role)
        ? previous
        : [...previous, role]
    );

    setRoles((previous) =>
      previous.includes(role)
        ? previous
        : [...previous, role]
    );

    setCustomRole("");
    setAddingRole(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchPreferences = {
      location,
      requiresSponsorship: sponsorship === "yes",
      workArrangements: arrangements,
      careerLevels: levels,
      targetRoles: roles,
    };

    // TODO: Persist preferences and activate the search.
    console.log(searchPreferences);
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-3xl space-y-10 rounded-2xl border border-border p-6 sm:p-10"
      >
        {/* Page heading */}
        <header className="space-y-3 py-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">
            Let&apos;s find your next opportunity.
          </h1>

          <p className="text-sm text-muted-foreground">
            Give me a starting point. I&apos;ll handle the search.
          </p>
        </header>

        {/* Resume card */}
        <div className="flex items-center gap-4 rounded-xl border border-border p-4">
          <FileText
            className="h-8 w-8 shrink-0"
            strokeWidth={1.5}
          />

          <div className="flex-1 space-y-1">
            <p className="font-medium">Resume.pdf</p>

            <p className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Successfully imported
            </p>

            <p className="text-xs text-muted-foreground">
              3 experiences · 4 projects · 18 skills
            </p>
          </div>

          <button
            type="button"
            className="shrink-0 text-sm underline underline-offset-4"
            onClick={() => {
              // TODO: Open candidate profile editor.
            }}
          >
            Edit profile
          </button>
        </div>

        {/* Four-question grid */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2">

          {/* Question 1: Location */}
          <div
            role="group"
            aria-labelledby="location-heading"
            className="space-y-3"
          >
            <h2
              id="location-heading"
              className="text-base font-semibold"
            >
              Where are you willing to work?
            </h2>

            <input
              aria-label="Preferred location"
              value={location}
              onChange={(event) =>
                setLocation(event.target.value)
              }
              placeholder="Enter a location"
              className="w-full rounded-lg border border-border bg-transparent px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />

            <div className="flex flex-wrap gap-2">
              {workArrangements.map((arrangement) => (
                <SelectionPill
                  key={arrangement}
                  label={arrangement}
                  selected={arrangements.includes(arrangement)}
                  onClick={() =>
                    toggleSelection(arrangement, setArrangements)
                  }
                />
              ))}
            </div>
          </div>

          {/* Question 2: Sponsorship */}
          <fieldset className="space-y-4">
            <legend className="text-base font-semibold">
              Do you require sponsorship?
            </legend>

            <div className="flex items-center gap-6">
              {(["yes", "no"] as const).map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="radio"
                    name="sponsorship"
                    value={option}
                    checked={sponsorship === option}
                    onChange={() => setSponsorship(option)}
                    required
                    className="h-4 w-4 accent-foreground"
                  />

                  {option === "yes" ? "Yes" : "No"}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Question 3: Career level */}
          <div
            role="group"
            aria-labelledby="level-heading"
            className="space-y-3"
          >
            <div className="space-y-1">
              <h2
                id="level-heading"
                className="text-base font-semibold"
              >
                Career level
              </h2>

              <p className="text-xs text-muted-foreground">
                Select all that apply.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {careerLevels.map((level) => (
                <SelectionPill
                  key={level}
                  label={level}
                  selected={levels.includes(level)}
                  onClick={() =>
                    toggleSelection(level, setLevels)
                  }
                />
              ))}
            </div>
          </div>

          {/* Question 4: Career objectives */}
          <div
            role="group"
            aria-labelledby="roles-heading"
            className="space-y-3"
          >
            <div className="space-y-1">
              <h2
                id="roles-heading"
                className="text-base font-semibold"
              >
                Career objectives
              </h2>

              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Sparkles className="h-3 w-3" />
                Suggested from your resume.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableRoles.map((role) => (
                <SelectionPill
                  key={role}
                  label={role}
                  selected={roles.includes(role)}
                  onClick={() =>
                    toggleSelection(role, setRoles)
                  }
                />
              ))}
            </div>

            {addingRole ? (
              <div className="flex gap-2">
                <input
                  autoFocus
                  aria-label="Custom role"
                  value={customRole}
                  onChange={(event) =>
                    setCustomRole(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addRole();
                    }
                  }}
                  placeholder="Enter a role"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />

                <button
                  type="button"
                  onClick={addRole}
                  className="rounded-lg bg-foreground px-3 text-sm text-background"
                >
                  Add
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingRole(true)}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                + Add another role
              </button>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Activation CTA */}
        <div className="space-y-5 pb-2 pt-3 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">
            Ready when you are.
          </h2>

          <p className="text-sm text-muted-foreground">
            I&apos;ll find the right opportunities and start
            preparing your applications.
          </p>

          <button
            type="submit"
            disabled={
              !sponsorship ||
              !arrangements.length ||
              !levels.length ||
              !roles.length
            }
            className="relative flex w-full items-center justify-center rounded-xl bg-foreground px-6 py-6 text-xl font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start my search

            <ArrowRight className="absolute right-6 h-6 w-6" />
          </button>

          <p className="text-xs leading-relaxed text-muted-foreground">
            I&apos;ll find opportunities, prepare your applications
            and help you stand out.
          </p>
        </div>
      </form>
    </main>
  );
}

/* Reusable selection component */

interface SelectionPillProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

function SelectionPill({
  label,
  selected,
  onClick,
}: SelectionPillProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`
        rounded-full border px-3 py-1.5
        text-xs font-medium transition-colors
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-ring
        ${
          selected
            ? "border-foreground bg-foreground text-background"
            : "border-border bg-transparent text-muted-foreground hover:border-foreground hover:text-foreground"
        }
      `}
    >
      {label}
    </button>
  );
}
