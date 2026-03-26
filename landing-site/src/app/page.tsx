"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import IMessagePhoneMockup from "@/components/IMessagePhoneMockup";
import {
  Mail,
  FileText,
  DollarSign,
  Search,
  ShieldCheck,
  MessageSquare,
  Clock3,
  User,
  Users,
  Truck,
  ArrowRight,
} from "lucide-react";

const painPoints = [
  {
    title: "Load Hunting Chaos",
    body: "Load boards move fast. Good loads disappear while you are checking emails, calling brokers, or sorting your next move.",
  },
  {
    title: "Dispatch Overload",
    body: "Rate cons, check calls, route updates, and broker follow-ups all pile up. You spend too much time dispatching and not enough time moving.",
  },
  {
    title: "Broker Risk",
    body: "One bad broker, one missed document, or one weak lane decision can kill margin on the load. You need better signals, faster.",
  },
];

const features = [
  {
    icon: Search,
    title: "Load Board Scanning + Broker Vetting",
    body: "Auto-scans DAT/Truckstop for loads that fit your equipment, lanes, and target RPM. Flags broker risk before you call.",
    sms: `"Find Dallas to Chicago reefer loads above $3.10 RPM."`,
    impact: "Book stronger loads without chasing bad brokers.",
    signals: ["RPM target", "Broker risk", "Reload fit"],
  },
  {
    icon: Mail,
    title: "Dispatch Inbox + Rate Reply Drafts",
    body: "Monitors your inbox, pulls out rate requests and broker emails, and drafts replies so you can approve and move.",
    sms: `"Broker offered $3,200 all-in. Counter at $3,450?"`,
    impact: "Turn inbound load interest into booked freight faster.",
    signals: ["Open offers", "Counter ready", "Reply aging"],
  },
  {
    icon: FileText,
    title: "POD/BOL Document Processing",
    body: "Collects PODs and BOLs, checks them for missing details, and keeps your paperwork moving the same day.",
    sms: `"POD received for Load #4521. Missing lumper receipt?"`,
    impact: "Get paperwork out faster and avoid payment delays.",
    signals: ["POD received", "Missing docs", "Ready to send"],
  },
  {
    icon: DollarSign,
    title: "Invoice + Broker Follow-Up",
    body: "Tracks submitted paperwork, invoice status, and broker payment timing so you know who owes what and when to follow up.",
    sms: `"Load #4521 still unpaid at 32 days. Send broker follow-up?"`,
    impact: "Protect cash flow without manual reminders.",
    signals: ["Submitted loads", "Past due", "Follow-up queue"],
  },
  // {
  //   icon: TrendingUp,
  //   title: "Quoting & Rate Intelligence",
  //   body: "Parses rate requests, pulls DAT rates and history, and generates competitive quotes with margin protection.",
  //   sms: `"Market up 5% on your lane — suggest bid?"`,
  // },
  {
    icon: ShieldCheck,
    title: "Document & Compliance Automation",
    body: "Tracks rate cons, permits, insurance details, and missing paperwork so dispatch stays clean and compliant.",
    sms: `"Rate con missing pickup number. Request it now?"`,
    impact: "Stay organized without building manual checklists.",
    signals: ["Rate con status", "Missing fields", "Compliance alerts"],
  },
  // {
  //   icon: Calendar,
  //   title: "Appointment & Reminder Scheduling",
  //   body: "Sets pickup and delivery appointments, sends reminders to carriers and shippers automatically.",
  //   sms: `"Load #123 pickup tomorrow — confirmed?"`,
  // },
  // {
  //   icon: Zap,
  //   title: "Market Intel & Growth Alerts",
  //   body: "Weekly lane rate summaries and opportunity alerts so you can move fast when the market shifts.",
  //   sms: `"LA-NY rates up 8% — new opportunities?"`,
  // },
];

const icpCards = [
  {
    icon: User,
    title: "Owner-Operators",
    body: "Find better loads, vet brokers faster, and keep paperwork moving without adding a full-time dispatcher.",
  },
  {
    icon: Truck,
    title: "Small Fleets",
    body: "Give a lean dispatch team leverage across multiple trucks without adding more admin headcount.",
  },
  {
    icon: Users,
    title: "Carrier Dispatch Teams",
    body: "Keep every truck moving with better lane visibility, faster broker responses, and cleaner communication.",
  },
];

const faqs = [
  {
    q: "What if it makes mistakes?",
    a: "You correct early outputs with plain text commands. It learns your exact formats and workflows, then accuracy climbs week over week.",
  },
  {
    q: "Do I need to change my workflow?",
    a: "No. You text it like a dispatcher. The system adapts to your process instead of forcing a new dashboard habit.",
  },
  {
    q: "Is my data secure?",
    a: "Each client runs in an isolated VPS environment with encryption in transit and at rest.",
  },
];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

export default function Home() {
  const heroCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroCardRef.current) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroCardRef.current,
        { y: 12, rotate: -1 },
        {
          y: -4,
          rotate: 1,
          duration: 2.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,#dbeafe_0%,transparent_45%),radial-gradient(circle_at_top_left,#eef2ff_0%,transparent_35%)]" />
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 shadow-sm backdrop-blur">
        <div className="mx-auto flex w-[min(1160px,94%)] items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 px-2.5 py-1.5 text-sm font-bold text-white">
              FB
            </div>
            <p className="text-sm font-semibold tracking-tight sm:text-base">
              Trucker Dispatch AI
            </p>
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#home"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Home
            </a>
            <a
              href="#demo"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              How it works
            </a>
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Features
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <a
              href="mailto:info@loadzy.ai?subject=Trucker%20Dispatch%20AI%20Demo"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Get a demo
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section
          id="home"
          className="mx-auto block w-[min(1160px,94%)] py-16 md:grid md:grid-cols-2 md:gap-10 md:py-20"
        >
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="mb-10 md:mb-0"
          >
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <MessageSquare className="h-3.5 w-3.5" />
              AI Dispatch Employee
            </p>
            <h1 className="text-[clamp(2.4rem,5.3vw,4.25rem)] font-bold leading-[1.05] tracking-tight text-slate-900">
              Your AI Dispatcher.
              <span className="block text-blue-600">One Text Away.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 md:text-lg">
              Your dedicated AI dispatch assistant that helps find loads, vet
              brokers, handle paperwork, and follow up by simple text message.
              We handle setup and maintenance so your trucks keep moving.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Get a demo
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-5 text-sm text-slate-500">
              Trusted by owner-operators and small fleets that need more booked
              miles with less admin.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                Secure VPS deployment
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                Setup in ~1 hour
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1">
                Load boards + SMS
              </span>
            </div>
            
          </motion.div>

          <motion.div
            ref={heroCardRef}
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="hidden w-full items-center justify-center md:flex md:mt-0"
          >
            <div className="[perspective:1400px]">
              <IMessagePhoneMockup
                deviceImageSrc="/iphone-image-hero.png"
                className="h-[686px] w-[336px] md:origin-bottom md:[transform:translateX(0)_translateY(-26px)_rotateY(-14deg)_rotateZ(12deg)_scale(1)] will-change-transform"
              />
            </div>
          </motion.div>
        </section>

        {/* Pain Points */}
        <section className="border-y border-slate-200/70 bg-white py-24">
          <div className="mx-auto w-[min(1160px,94%)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              Pain points
            </p>
            <motion.h2
              variants={reveal}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="text-center text-3xl font-bold tracking-tight md:text-5xl"
            >
              You are dispatching all day, not maximizing truck revenue.
            </motion.h2>
            <p className="mx-auto mt-4 max-w-3xl text-center text-sm leading-6 text-slate-600 md:text-base">
              Most small carriers lose time to manual dispatch work. This is
              built to clear that bottleneck first.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {painPoints.map((item) => (
                <motion.article
                  key={item.title}
                  variants={reveal}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {item.body}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="demo" className="bg-slate-50 py-24">
          <div className="mx-auto w-[min(1160px,94%)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              How it works
            </p>
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              How It Works - 3 Simple Steps
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-slate-600 md:text-base">
              We handle the heavy setup work. You control everything through
              simple texts.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <TimelineCard
                icon={Clock3}
                step="01"
                title="We Set It Up"
                body="We deploy your private AI on a secure VPS (takes us ~1 hour) and connect your email, DAT/Truckstop, and dispatch workflows."
                sms={`You: "What can you do?"\nAI: "I can scan loads, vet brokers, track paperwork, and help dispatch your trucks."`}
              />
              <TimelineCard
                icon={ShieldCheck}
                step="02"
                title="Customize for You"
                body="We train it on your lanes, RPM goals, equipment, and broker preferences — no extra work on your end."
                sms={`You: "Prioritize reefer loads above $3.10 RPM."\nAI: "Got it. I'll filter for that first."`}
              />
              <TimelineCard
                icon={MessageSquare}
                step="03"
                title="You Just Text"
                body='Send commands like "Find Dallas to Chicago reefer loads" and get results, broker checks, and reminders via iMessage/SMS.'
                sms={`You: "Find Dallas to Chicago reefer loads"\nAI: "Found 3 matches above your RPM target — want the best one first?"`}
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-white py-24">
          <div className="mx-auto w-[min(1160px,94%)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              Features
            </p>
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              What Your AI Employee Does For You
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-center text-sm leading-6 text-slate-600 md:text-base">
              The dispatch, broker communication, and paperwork workflows your
              team usually handles manually, now managed in one thread.
            </p>
            <div className="mt-10 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
              <motion.article
                variants={reveal}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-2xl shadow-slate-900/25"
              >
                <div className="pointer-events-none absolute -left-16 -top-20 h-48 w-48 rounded-full bg-blue-500/25 blur-3xl" />
                <div className="pointer-events-none absolute -right-16 -bottom-20 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="relative grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
                      Operations cockpit
                    </p>
                    <h3 className="mt-2 text-2xl font-bold leading-tight md:text-3xl">
                      See your dispatch operation in one glance.
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      Your AI thread is connected to load flow, broker risk,
                      document completion, and payment follow-ups so you can act
                      from one screen.
                    </p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-3">
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2">
                        <p className="text-[11px] uppercase tracking-wide text-emerald-300">
                          Loads Booked
                        </p>
                        <p className="text-lg font-bold text-emerald-200">11</p>
                      </div>
                      <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2">
                        <p className="text-[11px] uppercase tracking-wide text-amber-200">
                          Offers Pending
                        </p>
                        <p className="text-lg font-bold text-amber-100">7</p>
                      </div>
                      <div className="rounded-xl border border-blue-400/40 bg-blue-400/10 px-3 py-2">
                        <p className="text-[11px] uppercase tracking-wide text-blue-200">
                          Follow-Ups Due
                        </p>
                        <p className="text-lg font-bold text-blue-100">4</p>
                      </div>
                    </div>
                  </div>
                  <div className="relative mx-auto w-full max-w-[300px] rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 shadow-2xl shadow-black/40">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Live board snapshot
                    </p>
                    <div className="mt-3 space-y-2">
                      <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-300">
                          <span>Dallas → Chicago Reefer</span>
                          <span className="font-semibold text-emerald-300">$3,450</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-slate-700">
                          <div className="h-1.5 w-[82%] rounded-full bg-blue-400" />
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-300">
                          <span>Paperwork Queue</span>
                          <span className="font-semibold text-amber-300">4 pending</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-slate-700">
                          <div className="h-1.5 w-[56%] rounded-full bg-amber-400" />
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-300">
                          <span>Broker Follow-up</span>
                          <span className="font-semibold text-rose-300">$6k overdue</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-slate-700">
                          <div className="h-1.5 w-[38%] rounded-full bg-rose-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
              <motion.article
                variants={reveal}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                  Why carriers like this
                </p>
                <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                  Less dispatch chaos, faster decisions, stronger RPM.
                </h3>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                  <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    Prioritize loads by lane fit and RPM, not inbox order.
                  </li>
                  <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    Spot broker risk before booking with better vetting signals.
                  </li>
                  <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    Turn POD events into paperwork and payment actions automatically.
                  </li>
                  <li className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    Keep drivers, dispatch, and follow-ups aligned in one thread.
                  </li>
                </ul>
              </motion.article>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
              {features.map(({ icon: Icon, title, body, sms, impact, signals }, index) => (
                <FeatureCard
                  key={title}
                  icon={Icon}
                  title={title}
                  body={body}
                  sms={sms}
                  impact={impact}
                  signals={signals}
                  className={index >= features.length - 2 ? "lg:col-span-3" : "lg:col-span-2"}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Who This Is For */}
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 py-24 text-white">
          <div className="mx-auto w-[min(1160px,94%)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
              Ideal customers
            </p>
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              Who This Is Built For
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-slate-300 md:text-base">
              Built for carriers and dispatchers who move trucks every day, not
              operators who want another dashboard to babysit.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {icpCards.map(({ icon: Icon, title, body }) => (
                <motion.article
                  key={title}
                  variants={reveal}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  className="rounded-2xl border border-slate-700 bg-slate-800/80 p-6 backdrop-blur transition duration-200 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-950/40"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20">
                    <Icon className="h-5 w-5 text-blue-400" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Learning Advantage */}
        <section className="bg-white py-24">
          <div className="mx-auto w-[min(1160px,94%)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              Learning loop
            </p>
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              It learns you, not the other way around.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-slate-600 md:text-base">
              Week 1 you correct it. Week 4 it adapts to your lanes, broker
              preferences, and dispatch habits without custom development.
            </p>
            <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-lg shadow-slate-200/60">
              <div className="space-y-5 text-sm">
                <div>
                  <p className="font-semibold text-slate-700">
                    Week 1 · Assisted mode
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-slate-200">
                    <div className="h-2 w-[40%] rounded-full bg-amber-400" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    Week 2 · Pattern recognition
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-slate-200">
                    <div className="h-2 w-[70%] rounded-full bg-blue-500" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    Week 4 · High-confidence output
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-slate-200">
                    <div className="h-2 w-[95%] rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/*
        <section className="bg-white py-20">
          <div className="mx-auto w-[min(1160px,94%)]">
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              Real brokers, real results.
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {testimonials.map((item) => (
                <motion.article
                  key={item.author}
                  variants={reveal}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
                >
                  <p className="text-sm leading-6 text-slate-700">{item.quote}</p>
                  <p className="mt-4 text-sm font-semibold">{item.author}</p>
                  <p className="text-xs text-slate-500">{item.city}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
        */}

        {/*
        <section id="pricing" className="bg-white py-20">
          <div className="mx-auto w-[min(1160px,94%)]">
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              Simple pricing, no surprises.
            </h2>
          </div>
        </section>
        */}

        {/* FAQ */}
        <section className="bg-slate-50 py-24">
          <div className="mx-auto w-[min(960px,94%)]">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              FAQ
            </p>
            <h2 className="text-center text-3xl font-bold tracking-tight md:text-5xl">
              Questions? We&apos;ve got answers.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-slate-600 md:text-base">
              Fast answers for setup, security, and daily operations.
            </p>
            <div className="mt-8 space-y-3">
              {faqs.map((item) => (
                <article
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/40"
                >
                  <h3 className="text-sm font-semibold md:text-base">{item.q}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-slate-50 py-24">
          <div className="mx-auto w-[min(1160px,94%)]">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 px-6 py-14 text-white shadow-2xl shadow-blue-900/30 md:px-10">
              <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                    Stop chasing loads. Start moving trucks.
                  </h2>
                  <p className="mt-2 text-sm text-blue-100 md:text-base">
                    No card required. Setup is handled for you in about 1 hour.
                  </p>
                </div>
                <div className="flex gap-3">
                  <a
                    href="mailto:info@loadzy.ai?subject=Get%20a%20Demo"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-50"
                  >
                    Get a demo
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function TimelineCard({
  icon: Icon,
  step,
  title,
  body,
  sms,
}: {
  icon: React.ComponentType<{ className?: string }>;
  step: string;
  title: string;
  body: string;
  sms: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60">
      <div className="flex items-center gap-3">
        <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
          {step}
        </span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
          <Icon className="h-4 w-4 text-blue-600" />
        </div>
      </div>
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
      <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-900 px-3 py-2 font-mono text-xs leading-5 text-emerald-400">
        {sms}
      </pre>
    </article>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  body,
  sms,
  impact,
  signals,
  className = "",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  sms: string;
  impact: string;
  signals: string[];
  className?: string;
}) {
  return (
    <motion.article
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className={`group rounded-2xl border border-slate-200 bg-slate-50 p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-100/50 ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 transition duration-200 group-hover:bg-blue-600">
          <Icon className="h-5 w-5 text-blue-600 transition duration-200 group-hover:text-white" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
          Workflow
        </p>
      </div>
      <h3 className="mt-3 text-base font-semibold leading-snug">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
      <p className="mt-3 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs leading-5 text-emerald-400">
        {sms}
      </p>
      <p className="mt-3 text-sm font-medium text-slate-800">{impact}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {signals.map((signal) => (
          <span
            key={signal}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
          >
            {signal}
          </span>
        ))}
      </div>
    </motion.article>
  );
}
