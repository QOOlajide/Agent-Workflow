import Link from "next/link";

export function Header({ onboarding = false }: { onboarding?: boolean }) {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <span className="logo" aria-hidden="true" />
        career agent.
      </Link>

      {onboarding ? (
        <span className="muted text-xs">Getting started</span>
      ) : (
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-5 text-sm"
        >
          <a href="#product-demo">How it works</a>
          <span
            className="secondary"
            title="Authentication is not implemented"
          >
            Log in <small>(soon)</small>
          </span>
        </nav>
      )}
    </header>
  );
}
