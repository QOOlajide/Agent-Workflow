import { Header } from "@/components/career/header";
import { OnboardingForm } from "@/components/career/onboarding-form";

export default function Onboarding() {
  return (
    <>
      <Header onboarding />
      <main className="onboarding">
        <div className="onboarding-wrap">
          <header className="text-center mb-8">
            <p className="eyebrow">Your next chapter</p>
            <h1>Let&apos;s find your next opportunity.</h1>
            <p className="muted text-sm mt-3">
              Give me a starting point. I&apos;ll handle the search.
            </p>
          </header>
          <OnboardingForm />
        </div>
      </main>
    </>
  );
}
