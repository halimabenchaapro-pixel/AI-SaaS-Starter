import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PricingCards } from "@/components/PricingCards";
import {
  FileText,
  Pencil,
  Expand,
  Sparkles,
  ArrowRight,
  Zap,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">ScribeAI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge />
          <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl">
            Write{" "}
            <span className="text-primary">10x faster</span> with AI
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Summarize, rewrite, and expand any text instantly using Claude AI.
            Start free with 10 requests per day, or go unlimited with Pro.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="gap-2">
                Get started free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#pricing">
              <Button size="lg" variant="outline">
                See pricing
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold">
            Powerful AI text tools at your fingertips
          </h2>
          <p className="mt-4 text-muted-foreground">
            Three powerful actions to transform your text in seconds
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
          <FeatureCard
            icon={<FileText className="h-10 w-10 text-primary" />}
            title="Summarize"
            description="Distill long texts into clear, concise summaries that capture every key point. Perfect for research, articles, and meeting notes."
          />
          <FeatureCard
            icon={<Pencil className="h-10 w-10 text-primary" />}
            title="Rewrite"
            description="Transform your writing with improved clarity, flow, and readability while preserving your original meaning and intent."
          />
          <FeatureCard
            icon={<Expand className="h-10 w-10 text-primary" />}
            title="Expand"
            description="Flesh out your ideas with more detail, examples, and depth. Turn bullet points into full paragraphs effortlessly."
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t bg-muted/50 py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16">
            How it works
          </h2>
          <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            <Step
              number="1"
              title="Paste your text"
              description="Drop any text into the editor — articles, emails, notes, anything."
            />
            <Step
              number="2"
              title="Pick an action"
              description="Choose to summarize, rewrite, or expand your text with optional tone settings."
            />
            <Step
              number="3"
              title="Get instant results"
              description="Watch as Claude AI transforms your text in real time with streaming output."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold">Simple, transparent pricing</h2>
          <p className="mt-4 text-muted-foreground">
            Start free. Upgrade when you need more.
          </p>
        </div>
        <PricingCards />
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/50 py-24">
        <div className="container mx-auto px-4 text-center">
          <Zap className="h-12 w-12 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold">Ready to write faster?</h2>
          <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
            Join thousands of writers, students, and professionals who use
            ScribeAI to transform their text.
          </p>
          <Link href="/signup">
            <Button size="lg" className="mt-8 gap-2">
              Start for free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 ScribeAI. Built with Next.js, FastAPI, and Claude AI.</p>
        </div>
      </footer>
    </div>
  );
}

function Badge() {
  return (
    <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm">
      <Sparkles className="h-3 w-3 mr-2 text-primary" />
      Powered by Claude AI
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-8 text-center">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
        {number}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
