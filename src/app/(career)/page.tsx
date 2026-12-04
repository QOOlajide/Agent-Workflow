import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/career/header";
import { Activity } from "@/components/career/activity";
import { ProductDemo } from "@/components/career/product-demo";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <p className="eyebrow">Your personal career agent</p>
          <h1>
            Your next opportunity shouldn&apos;t be a{" "}
            <em>full-time job.</em>
          </h1>
          <p className="hero-copy">
            An AI career agent that finds the right opportunities, prepares
            your applications and helps you stand out.
          </p>
          <Link className="primary" href="/onboarding">
            Get started <ArrowRight size={17} />
          </Link>
          <p className="muted text-xs mt-3">
            You stay in control. Your agent handles the groundwork.
          </p>
          <Activity />
          <p className="muted text-xs mt-6">
            Less searching. Less repetition. More meaningful opportunities.
          </p>
        </section>

        <ProductDemo />

        <section className="final-cta">
          <Link className="primary" href="/onboarding">
            Get started <ArrowRight size={17} />
          </Link>
        </section>
      </main>

      <footer className="site-footer">
        <span>career agent.</span>
        <span>Privacy &amp; terms — coming soon</span>
      </footer>
    </>
  );
}
