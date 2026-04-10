import Link from "next/link";
import {
  ArrowRight,
  Search,
  MessageSquare,
  Users,
  Shield,
  Zap,
  Globe,
  Activity,
} from "lucide-react";
import { redirect } from "next/navigation";

import { getOptionalUser } from "@/lib/auth";

const features = [
  {
    icon: Users,
    id: "NO. 01",
    title: "COMPLETE PROFILES",
    desc: "A clear place to keep work history, skills, and background details up to date.",
  },
  {
    icon: Search,
    id: "NO. 02",
    title: "EASY SEARCH",
    desc: "Search by class year, company, and skills to find the right alumni quickly.",
  },
  {
    icon: MessageSquare,
    id: "NO. 03",
    title: "PRIVATE MESSAGES",
    desc: "Send direct messages when you want to reconnect, ask for advice, or follow up.",
  },
  {
    icon: Activity,
    id: "NO. 04",
    title: "SHARED EVENTS",
    desc: "Post reunions, talks, hiring sessions, and community meetups in one calendar.",
  },
];

export default async function HomePage() {
  const { user } = await getOptionalUser();
  if (user) redirect("/dashboard");

  return (
    <main className="w-full min-h-screen overflow-hidden bg-background text-foreground">
      <header className="fixed top-0 z-50 w-full glass-header">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 animate-pulse bg-primary" />
            <span className="font-serif text-xl font-bold tracking-tight text-foreground">Alumni Bridge</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="mr-6 hidden items-center gap-4 label-mono text-muted-foreground md:flex">
              <span>ALUMNI NETWORK</span>
              <span className="h-1 w-1 rounded-full bg-border" />
              <span>MEMBERS</span>
            </div>
            <Link href="/login" className="label-mono font-bold text-muted-foreground transition-colors hover:text-primary">
              LOG IN
            </Link>
            <Link href="/signup" className="corner-brackets relative group flex items-center gap-2 bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90">
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              CREATE ACCOUNT
            </Link>
          </div>
        </div>
      </header>

      <section className="relative w-full px-4 pb-24 pt-32 md:px-8 md:pb-32 md:pt-48">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />

        <div className="relative z-10 mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[1fr_400px] lg:gap-24">
          <div className="animate-reveal space-y-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-3 border border-border bg-card/50 px-3 py-1 label-mono backdrop-blur-sm">
                <span className="h-2 w-2 rounded-none bg-secondary" />
                <span>ALUMNI NETWORK</span>
              </div>
              <h1 className="display-lg leading-[0.9]">
                STAY CONNECTED WITH YOUR <span className="italic text-primary">ALUMNI COMMUNITY.</span>
              </h1>
              <p className="max-w-2xl font-serif text-xl leading-relaxed text-muted-foreground">
                Keep profiles, messages, and events in one place so it is easier to reconnect,
                ask for help, and share opportunities with fellow alumni.
              </p>
            </div>

            <div className="flex flex-col items-start gap-6 pt-4 sm:flex-row sm:items-center">
              <Link href="/signup" className="corner-brackets relative group flex items-center gap-3 bg-secondary px-8 py-4 text-sm font-bold uppercase tracking-wider text-secondary-foreground transition-colors hover:bg-secondary/80">
                CREATE ACCOUNT
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/login" className="label-mono border-b border-muted-foreground/30 py-2 font-semibold text-muted-foreground transition-colors hover:border-foreground hover:text-foreground">
                LOG IN TO YOUR ACCOUNT
              </Link>
            </div>
          </div>

          <div className="ghost-border animate-reveal delay-200 flex flex-col justify-between p-6">
            <div>
              <div className="mb-8 flex items-center justify-between border-b border-border pb-4">
                <span className="label-mono font-bold text-primary">AT A GLANCE</span>
                <span className="label-mono flex items-center gap-2 text-muted-foreground animate-pulse">
                  LIVE <span className="h-2 w-2 bg-secondary" />
                </span>
              </div>

              <div className="space-y-8">
                {[
                  { val: "12.4K", lbl: "ALUMNI MEMBERS", note: "People in the directory." },
                  { val: "0.02s", lbl: "SEARCH TIME", note: "Fast results when you need them." },
                  { val: "99.9%", lbl: "UPTIME", note: "Available whenever people check in." },
                ].map((row) => (
                  <div key={row.lbl} className="flex items-start gap-6">
                    <span className="text-4xl leading-none text-foreground font-serif">{row.val}</span>
                    <div>
                      <span className="label-mono font-bold text-primary">{row.lbl}</span>
                      <p className="mt-1 font-serif text-sm text-muted-foreground">{row.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-6 px-4 py-5 md:px-8">
          <div className="flex items-center gap-3">
            <span className="pulse-primary h-2 w-2 bg-secondary" />
            <span className="label-mono font-bold text-foreground">BUILT FOR EVERYDAY USE</span>
          </div>
          <div className="flex flex-wrap gap-10">
            {[
              { icon: Shield, text: "PRIVATE ACCOUNTS" },
              { icon: Zap, text: "FAST SEARCH" },
              { icon: Globe, text: "AVAILABLE ANYWHERE" },
            ].map(({ icon: Icon, text }, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-primary" />
                <span className="label-mono text-muted-foreground">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-[1400px] px-4 py-24 md:px-8 md:py-32">
        <div className="absolute left-10 top-0 hidden h-full w-px bg-border lg:block" />
        <div className="absolute right-10 top-0 h-full w-px bg-border" />

        <div className="relative z-10 mb-20 max-w-2xl pl-0 lg:pl-20">
          <span className="label-mono font-bold text-primary">WHAT YOU CAN DO</span>
          <h2 className="headline-lg mt-4">BUILT FOR REAL ALUMNI CONNECTIONS.</h2>
        </div>

        <div className="relative z-10 grid gap-8 pl-0 md:grid-cols-2 lg:pl-20">
          {features.map((feature, index) => (
            <div key={feature.id} className={`ghost-border group animate-reveal p-8 transition-colors hover:border-primary/50 delay-${(index + 1) * 100}`}>
              <div className="mb-8 flex items-center justify-between border-b border-border/50 pb-4">
                <div className="border border-border bg-card p-3 transition-colors group-hover:border-primary">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <span className="label-mono text-muted-foreground transition-colors group-hover:text-foreground">{feature.id}</span>
              </div>
              <h3 className="mb-3 font-serif text-xl font-bold text-foreground">{feature.title}</h3>
              <p className="font-serif text-md leading-relaxed text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-12 px-4 py-24 md:flex-row md:items-center md:px-8 md:py-32">
          <div className="max-w-xl">
            <span className="label-mono font-bold text-secondary">READY TO JOIN?</span>
            <h2 className="headline-lg mt-4">CREATE YOUR ACCOUNT AND START CONNECTING.</h2>
          </div>
          <Link href="/signup" className="corner-brackets relative group flex shrink-0 items-center gap-3 bg-primary px-8 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90">
            CREATE ACCOUNT
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border bg-background pb-8 pt-16">
        <div className="mx-auto max-w-[1400px] px-4 md:px-8">
          <div className="grid gap-12 pb-16 sm:grid-cols-3">
            <div>
              <span className="font-serif text-xl font-bold text-foreground">Alumni Bridge</span>
              <p className="mt-4 max-w-xs font-serif text-sm leading-relaxed text-muted-foreground">
                A simple alumni community for staying in touch, asking for help, and sharing opportunities.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <span className="label-mono font-bold text-foreground">HELPFUL LINKS</span>
              <Link href="/login" className="text-sm font-serif text-muted-foreground transition-colors hover:text-primary">Log In</Link>
              <Link href="/signup" className="text-sm font-serif text-muted-foreground transition-colors hover:text-primary">Create Account</Link>
            </div>
            <div className="flex flex-col gap-4">
              <span className="label-mono font-bold text-foreground">BUILT WITH</span>
              <span className="text-sm font-serif text-muted-foreground">Next.js // Supabase // PostgreSQL</span>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 label-mono text-muted-foreground sm:flex-row">
            <span>Copyright {new Date().getFullYear()} Alumni Bridge. All rights reserved.</span>
            <span className="flex items-center gap-2"><div className="h-2 w-2 bg-secondary" /> STATUS: LIVE</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
