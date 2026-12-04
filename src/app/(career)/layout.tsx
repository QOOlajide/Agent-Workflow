import "./career.css";

/**
 * Layout for the career agent screens (landing + onboarding).
 * The `theme-career` wrapper scopes the light theme so the workflow
 * canvas at /workflow keeps the global dark theme untouched.
 */
export default function CareerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="theme-career">{children}</div>;
}
