"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Binary,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Compass,
  Cpu,
  Database,
  Gamepad2,
  Globe,
  Layers,
  Network,
  Palette,
  Repeat,
  Search,
  Shield,
  Smartphone,
  Webhook,
  Wrench,
} from "lucide-react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import CardSwap, { Card, CardSwapHandle } from "@/components/CardSwap";
import { CorporateOrbitCrest } from "@/components/CorporateOrbitCrest";
import { CyberMeshCanvas } from "@/components/CyberMeshCanvas";
import { HeroAnnouncementBar } from "@/components/HeroAnnouncementBar";
import { LightBeamButton } from "@/components/LightBeamButton";
import { MagneticWrap } from "@/components/MagneticWrap";
import {
  CountUpMetric,
  MotionReveal,
  ScrollDepthParallax,
  ScrollScaleReveal,
  ScrollTiltShowcase,
  SplitTextSlideDown,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { NewsletterBox } from "@/components/NewsletterBox";
import { SpotlightTiltCard } from "@/components/SpotlightTiltCard";

const LightRays = dynamic(() => import("@/components/LightRays"), { ssr: false });
const ArchitectureShowcase = dynamic(() =>
  import("@/components/ArchitectureShowcase").then((m) => m.ArchitectureShowcase)
);
const VpsOperationsShowcase = dynamic(() =>
  import("@/components/VpsOperationsShowcase").then((m) => m.VpsOperationsShowcase)
);
const DeliveryMilestoneScrubber = dynamic(() =>
  import("@/components/DeliveryMilestoneScrubber").then((m) => m.DeliveryMilestoneScrubber)
);
import type { AnnouncementItem, BlogPost, ProductItem, ProjectItem, ServiceDivision, TestimonialItem } from "@/lib/types";
import {
  DIVISION_CATEGORIES,
  DivisionCategoryId,
  filterDivisions,
} from "@/data/divisionFilters";
import {
  COMPANY_ABOUT,
  ENGAGEMENT_MODELS,
  FOUNDER_PROFILE,
  HOME_ENTITY_FAQS,
  SOLUTIONS_FOR_EVERY_NEED,
  WHY_CHOOSE_POINTS,
} from "@/data/company";

const STACK_MARQUEE = [
  "Next.js",
  "TypeScript",
  "React 19",
  "Python FastAPI",
  "PostgreSQL",
  "Redis",
  "Docker",
  "Nginx TLS 1.3",
  "OWASP ASVS",
  "Ubuntu LTS",
  "Cloudflare",
  "pgvector",
  "OpenAPI 3.1",
  "GSAP & WebGL",
];

const SOLUTION_GOALS = [
  {
    id: "web-saas",
    tab: "Web & SaaS",
    title: "Custom websites, portals, and SaaS platforms",
    simple: "Launch a fast, modern website, customer portal, or subscription software product tailored to your workflow.",
    technical: "Next.js App Router, React, TypeScript, PostgreSQL, role-based access control, Stripe/payment webhooks, and technical SEO.",
    timeline: "2 – 8 weeks depending on scope",
    serviceHref: "/services/software-development/",
    estimatorHref: "/project-estimator/?track=mvp",
    contactService: "Software Development",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
  },
  {
    id: "ai-bots",
    tab: "AI & Bots",
    title: "AI assistants, document search, and automation bots",
    simple: "Automate support, internal document search, and community workflows on your website, Telegram, or Discord.",
    technical: "Citation-backed RAG with pgvector, Python FastAPI, Zod schema validation, tool-calling guards, and webhook bots.",
    timeline: "1 – 4 weeks",
    serviceHref: "/services/ai-development/",
    estimatorHref: "/project-estimator/?track=saas",
    contactService: "AI & Machine Learning",
    stack: ["Python FastAPI", "pgvector", "OpenAI / Gemini", "Telegram / Discord API"],
  },
  {
    id: "security",
    tab: "Security Audit",
    title: "Authorized penetration testing & security hardening",
    simple: "Find and fix security flaws in your web app, API, or Linux server before launch or customer audits.",
    technical: "Manual OWASP Web & API Top 10 testing, auth/BOLA verification, PoC findings report, and remediation re-testing under signed RoE.",
    timeline: "1 – 3 weeks",
    serviceHref: "/services/penetration-testing/",
    estimatorHref: "/project-estimator/?track=security",
    contactService: "Cybersecurity & Information Security",
    stack: ["OWASP ASVS", "API Security", "TLS / CSP", "Signed RoE"],
  },
  {
    id: "vps-cloud",
    tab: "Cloud & VPS",
    title: "Managed Linux VPS servers, Docker & backups",
    simple: "Run your apps on secure, monitored cloud servers without spending hours managing Linux updates yourself.",
    technical: "Ubuntu LTS provisioning, UFW/Fail2ban hardening, Docker bridge isolation, Nginx TLS 1.3 reverse proxy, and encrypted Restic backups.",
    timeline: "2 – 5 days setup + ongoing care",
    serviceHref: "/vps-cloud/",
    estimatorHref: "/project-estimator/",
    contactService: "VPS Management, Updates & Security Checking",
    stack: ["Ubuntu LTS", "Docker", "Nginx", "Restic Backups"],
  },
  {
    id: "apis",
    tab: "APIs & Backends",
    title: "REST APIs, databases & system integrations",
    simple: "Connect your web app, mobile app, and third-party tools so data syncs reliably and securely.",
    technical: "Typed REST/WebSocket backends, SHA-256 scoped API keys, Redis sliding-window rate limiting, and OpenAPI 3.1 specs.",
    timeline: "2 – 5 weeks",
    serviceHref: "/services/api-development/",
    estimatorHref: "/project-estimator/",
    contactService: "API Development",
    stack: ["Node.js / Go", "PostgreSQL", "Redis", "OpenAPI 3.1"],
  },
];

const HERO_BACKDROP_GRADIENT =
  "radial-gradient(ellipse at 24% 20%, rgba(56,189,248,0.16) 0%, rgba(59,130,246,0.08) 44%, #06080d 84%)";

const ROTATING_PRACTICES = [
  "Custom Software & SaaS",
  "Applied AI & RAG Systems",
  "Authorized Cybersecurity",
  "REST APIs & Automation",
  "Managed Cloud & VPS Ops",
];

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Shield,
  Cpu,
  Globe,
  Smartphone,
  Webhook,
  Gamepad2,
  Binary,
  Network,
  Cloud,
  Bot,
  Palette,
  Database,
  Compass,
};

function statusBadgeClass(status: string) {
  if (status === "Available" || status === "Deployed" || status === "Active") {
    return "text-emerald-300 border-emerald-500/35 bg-black/80";
  }
  if (status === "Beta") {
    return "text-sky-300 border-sky-400/35 bg-black/80";
  }
  return "text-amber-300 border-amber-400/35 bg-black/80";
}

export function HomeClient({
  divisions,
  products,
  projects,
  posts,
  testimonials,
  announcements = [],
  officialEmail,
}: {
  divisions: ServiceDivision[];
  products: ProductItem[];
  projects: ProjectItem[];
  posts: BlogPost[];
  testimonials: TestimonialItem[];
  announcements?: AnnouncementItem[];
  officialEmail: string;
}) {
  const [roleIdx, setRoleIdx] = useState(0);
  const [divisionCategory, setDivisionCategory] = useState<DivisionCategoryId>("all");
  const [showAllDivisions, setShowAllDivisions] = useState(false);
  const [goalId, setGoalId] = useState<string>(SOLUTION_GOALS[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const activeGoal = SOLUTION_GOALS.find((g) => g.id === goalId) || SOLUTION_GOALS[0];
  const filteredDivisions = filterDivisions(divisions, divisionCategory);
  const visibleDivisions =
    divisionCategory === "all" && !showAllDivisions ? filteredDivisions.slice(0, 6) : filteredDivisions;

  const deckProjects = projects.slice(0, 4);
  const secondaryProjects = projects.length > 4 ? projects.slice(4, 7) : projects.slice(0, 3);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const swapRef = useRef<CardSwapHandle>(null);
  const activeDeckProject = deckProjects[activeCardIdx] || deckProjects[0];

  const [heroMounted, setHeroMounted] = useState(false);
  useEffect(() => {
    setHeroMounted(true);
  }, []);
  const heroRef = useRef<HTMLElement>(null);
  const heroReduced = useReducedMotion();
  const disableHeroParallax = heroMounted && Boolean(heroReduced);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroGridY = useTransform(heroScroll, [0, 1], [0, 88]);
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, 42]);
  const heroCardY = useTransform(heroScroll, [0, 1], [0, -28]);
  const heroCardRotateX = useTransform(heroScroll, [0, 1], [0, 5]);

  useEffect(() => {
    const id = setInterval(() => setRoleIdx((i) => (i + 1) % ROTATING_PRACTICES.length), 2600);
    return () => clearInterval(id);
  }, []);

  const heroContent = (
    <div className="relative z-10 max-w-[1200px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Left Hero Column */}
      <motion.div
        style={disableHeroParallax ? undefined : { y: heroCopyY }}
        className="lg:col-span-7 min-w-0 flex flex-col items-start text-left will-change-transform"
      >
        <div className="hero-entrance inline-flex items-center gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] font-tech font-medium uppercase tracking-[0.12em] sm:tracking-[0.2em] text-sky-300/95 mb-6 max-w-full leading-snug">
          <span className="w-6 sm:w-7 h-px bg-sky-400/65 shrink-0" aria-hidden="true" />
          <span>KARVION TECHNOLOGIES · GLOBAL ENGINEERING</span>
        </div>

        <h1 className="hero-entrance-delay-1 text-[2.45rem] sm:text-5xl lg:text-[62px] font-bold leading-[1.04] tracking-[-0.035em] text-white mb-5 drop-shadow-2xl max-w-full">
          Custom Software,{" "}
          <span className="whitespace-nowrap">AI &amp; Security</span>
          <br className="hidden sm:block" />{" "}
          <span className="font-tech font-semibold accent-text-gradient inline-block">
            built to scale.
          </span>
        </h1>

        <p className="hero-entrance-delay-2 text-lg sm:text-[1.4rem] text-slate-200 font-normal mb-4 max-w-2xl min-h-[3.4rem] sm:min-h-[2.2rem] leading-snug">
          Engineering{" "}
          <motion.span
            key={roleIdx}
            initial={{ opacity: 0.25, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="font-tech font-semibold text-sky-300 inline-block px-0.5"
          >
            {ROTATING_PRACTICES[roleIdx]}
          </motion.span>{" "}
          for modern businesses.
        </p>

        <p className="hero-entrance-delay-2 text-sm sm:text-base text-slate-300/90 max-w-xl font-normal leading-relaxed mb-8">
          We design, build, and secure custom software, web and mobile applications, REST APIs, applied AI workflows, and managed Linux servers for startups and enterprises worldwide.
        </p>

        <div className="hero-entrance-delay-3 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-7 w-full pointer-events-auto">
          <MagneticWrap strength={0.2} maxOffset={5} className="w-full sm:w-auto">
            <LightBeamButton
              href="/contact/"
              className="w-full sm:w-auto"
              innerClassName="w-full sm:w-auto bg-white text-slate-950 hover:bg-[#0d1320] hover:text-white px-7 py-3.5 text-xs sm:text-sm font-semibold min-h-[44px]"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </LightBeamButton>
          </MagneticWrap>
          <MagneticWrap strength={0.16} maxOffset={4} className="w-full sm:w-auto">
            <Link
              href="/services/"
              className="liquid-glass interactive-press rounded-full w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium px-6 py-3.5 text-white hover:border-sky-400/55 min-h-[44px] whitespace-nowrap"
            >
              <span>Explore 14 Divisions</span>
              <ArrowRight className="w-4 h-4 text-sky-300 shrink-0" />
            </Link>
          </MagneticWrap>
          <Link
            href="/company-profile/"
            className="liquid-glass interactive-press rounded-full w-full sm:w-auto inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium px-5 py-3.5 text-slate-200 hover:text-white min-h-[44px] whitespace-nowrap"
          >
            <span>Company Profile</span>
          </Link>
        </div>

        {/* Verified Governance & Trust Strip */}
        <div className="hero-entrance-delay-3 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-300/90">
          {[
            "Written RoE Security Governance",
            "Milestone-Based Delivery",
            "Full IP & Source Handover",
          ].map((badge) => (
            <span key={badge} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{badge}</span>
            </span>
          ))}
        </div>
      </motion.div>

      {/* Right Hero Column: Executive Practice & Architecture Brief */}
      <motion.div
        style={
          disableHeroParallax
            ? undefined
            : { y: heroCardY, rotateX: heroCardRotateX, transformPerspective: 1100 }
        }
        className="hero-entrance-delay-2 lg:col-span-5 min-w-0 pointer-events-auto will-change-transform"
      >
        <SpotlightTiltCard maxTilt={5.5}>
          <div className="liquid-glass-strong rounded-2xl p-6 border border-white/[0.13] space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.62)]">
            <div className="flex items-center justify-between border-b border-white/[0.09] pb-3.5">
              <span className="text-[11px] font-tech font-semibold text-sky-300 uppercase tracking-[0.14em] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                Core Engineering Practice
              </span>
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.09]">
                India · Global
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  href: "/services/software-development/",
                  icon: Cpu,
                  title: "Software & SaaS",
                  desc: "Business apps & portals · Next.js, SQL",
                },
                {
                  href: "/services/ai-development/",
                  icon: Bot,
                  title: "Applied AI & RAG",
                  desc: "Document search & bots · FastAPI",
                },
                {
                  href: "/services/cybersecurity/",
                  icon: Shield,
                  title: "Authorized Security",
                  desc: "Pentesting & OWASP API audits",
                },
                {
                  href: "/vps-cloud/",
                  icon: Cloud,
                  title: "Cloud & VPS Ops",
                  desc: "Linux setup, Docker & backups",
                },
              ].map((card) => {
                const CardIcon = card.icon;
                return (
                  <Link
                    key={card.href}
                    href={card.href}
                    className="kinetic-card relative p-3.5 rounded-xl bg-white/[0.03] hover:bg-sky-500/[0.08] border border-white/10 hover:border-sky-400/45 group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="w-8 h-8 rounded-lg bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-300 group-hover:scale-105 group-hover:bg-sky-400/20 transition-all">
                        <CardIcon className="w-4 h-4" />
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                    <div className="text-[13px] font-semibold text-white">{card.title}</div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-snug">{card.desc}</p>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {["Next.js", "FastAPI", "OWASP ASVS", "Docker"].map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-[10px] font-mono-tech text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-tech font-semibold uppercase tracking-wider text-sky-300">
                  Technical Discovery
                </div>
                <div className="text-xs text-slate-200 mt-0.5">
                  Schedule an architecture or security scope review
                </div>
              </div>
              <Link
                href="/consultation/"
                className="interactive-press px-4 py-2 rounded-full accent-gradient text-slate-950 font-semibold text-xs shrink-0 hover:opacity-95 shadow-[0_0_20px_rgba(56,189,248,0.28)]"
              >
                Consult
              </Link>
            </div>
          </div>
        </SpotlightTiltCard>
      </motion.div>
    </div>
  );

  return (
    <>
      {/* 1. CYBER-CONSTELLATION HERO */}
      <section ref={heroRef} className="relative w-full min-h-[88vh] bg-[#06080d] text-white overflow-hidden flex flex-col">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: HERO_BACKDROP_GRADIENT }}
          aria-hidden="true"
        />
        <div className="hero-aurora absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="hero-beam-ray absolute inset-0 pointer-events-none" aria-hidden="true" />
        <motion.div
          style={disableHeroParallax ? undefined : { y: heroGridY }}
          className="absolute inset-0 pointer-events-none will-change-transform"
          aria-hidden="true"
        >
          <div className="hero-perspective-grid absolute inset-0" />
        </motion.div>
        <CyberMeshCanvas theme="cyber-mesh" />
        <div className="relative z-20 w-full pt-[74px] md:pt-[80px]">
          <HeroAnnouncementBar initialAnnouncements={announcements} />
        </div>
        <div className="relative z-[6] w-full flex-1 flex items-center pt-10 md:pt-12 pb-24 sm:pb-20 px-6 md:px-12">
          <div className="relative z-10 w-full">{heroContent}</div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#06080d] pointer-events-none z-[7]"
          aria-hidden="true"
        />
      </section>

      {/* 1B. CORE ENGINEERING STACK MARQUEE */}
      <div className="relative w-full bg-[#06080d] border-y border-white/[0.08] py-4 overflow-hidden">
        <div className="max-w-[1280px] mx-auto marquee-mask overflow-hidden">
          <div className="animate-marquee items-center gap-4">
            {[0, 1].map((dup) => (
              <div key={dup} aria-hidden={dup === 1} className="flex items-center gap-4 pr-4 shrink-0">
                {STACK_MARQUEE.map((tech) => (
                  <span
                    key={`${dup}-${tech}`}
                    className="marquee-chip inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.09] text-[11px] font-mono-tech text-slate-300 whitespace-nowrap cursor-default"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#89AACC]/75" />
                    {tech}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. INTERACTIVE 4-LAYER SYSTEM ARCHITECTURE SHOWCASE */}
      <ScrollScaleReveal>
        <ArchitectureShowcase />
      </ScrollScaleReveal>

      {/* 2B. INTERACTIVE VPS MANAGEMENT, UPDATES & SECURITY CHECKING */}
      <ScrollScaleReveal>
        <VpsOperationsShowcase />
      </ScrollScaleReveal>

      {/* 3. COMPANY OVERVIEW & CORE VALUES */}
      <section className="relative w-full bg-[#0b0e15] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="default" />
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-400 uppercase tracking-[0.22em]">
                <span className="w-6 h-px bg-[#89AACC]/60" />
                <span>Company Profile</span>
              </div>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium text-white tracking-tight">
                <SplitTextSlideDown text="Engineering systems," trigger="inView" stagger={0.018} />{" "}
                <SplitTextSlideDown
                  text="securing digital infrastructure."
                  trigger="inView"
                  delay={0.2}
                  stagger={0.015}
                  className="font-display italic"
                  letterClassName="accent-text-gradient"
                />
              </h2>
            </div>
            <div className="flex justify-center md:justify-end shrink-0 md:pr-2">
              <ScrollDepthParallax offset={16}>
                <CorporateOrbitCrest size="lg" />
              </ScrollDepthParallax>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC] mb-1">Who We Help</div>
              <div className="text-[13px] sm:text-sm text-neutral-200">Startups, agencies, founders, and growing product teams worldwide</div>
            </div>
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC] mb-1">What We Build</div>
              <div className="text-[13px] sm:text-sm text-neutral-200">Custom web apps, REST APIs, AI search/bots, and managed Linux VPS</div>
            </div>
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC] mb-1">How You Own It</div>
              <div className="text-[13px] sm:text-sm text-neutral-200">Milestone sign-off, clean documentation, and 100% source ownership</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5"
            >
              <p className="text-base md:text-lg font-light text-neutral-100 leading-relaxed">
                {COMPANY_ABOUT.intro}
              </p>
              {COMPANY_ABOUT.overviewParagraphs.map((p, idx) => (
                <p key={idx} className="text-sm text-neutral-300 font-light leading-relaxed">
                  {p}
                </p>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC] mb-1.5">
                    Our Mission
                  </div>
                  <p className="text-[13px] sm:text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC] mb-1.5">
                    Our Vision
                  </div>
                  <p className="text-[13px] sm:text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
                </div>
              </div>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link href="/about/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#89AACC] hover:text-white">
                  Read Full Company Overview <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link href="/mission-vision/" className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white">
                  Core Values &amp; Governance <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-5">
              <SpotlightTiltCard maxTilt={4}>
                <div className="liquid-glass rounded-2xl p-6 border border-white/10">
                  <div className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-300 mb-4 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#89AACC]" />
                    Core Engineering Values
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {COMPANY_ABOUT.coreValues.slice(0, 4).map((v) => (
                      <div key={v.title} className="p-3.5 rounded-xl bg-white/[0.025] border border-white/10">
                        <div className="text-[13px] font-semibold text-white mb-1">{v.title}</div>
                        <p className="text-xs text-neutral-400 leading-relaxed">{v.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightTiltCard>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 14-DIVISION SERVICES DIRECTORY WITH 3D TILT CARDS */}
      <section className="cv-auto relative w-full bg-[#06080d] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs text-neutral-400 uppercase tracking-[0.22em] mb-2">
                <span className="w-6 h-px bg-[#89AACC]/60" />
                <span>Services Directory</span>
              </div>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight">
                <SplitTextSlideDown text="Engineering" trigger="inView" stagger={0.02} />{" "}
                <SplitTextSlideDown
                  text="capabilities"
                  trigger="inView"
                  delay={0.14}
                  stagger={0.02}
                  className="font-display italic"
                  letterClassName="accent-text-gradient"
                />
              </h2>
              <p className="text-sm md:text-base font-normal text-neutral-400 mt-2.5 max-w-xl leading-relaxed">
                Fourteen technology divisions covering custom software, cybersecurity, AI workflows, REST APIs, cloud servers, and authorized software analysis.
              </p>
            </div>
            <Link
              href="/services/"
              className="interactive-press inline-flex items-center gap-2 rounded-full text-xs font-medium px-5 py-2.5 bg-[#0d1320] text-white hover:bg-[#131d30] border border-white/15 shrink-0"
            >
              Browse Full Directory <ArrowUpRight className="w-3.5 h-3.5 text-[#89AACC]" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {DIVISION_CATEGORIES.map((cat) => {
              const isSelected = divisionCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setDivisionCategory(cat.id)}
                  className={`relative px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "text-black font-semibold"
                      : "liquid-glass text-neutral-300 hover:text-white border border-white/10"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="homeDivFilterPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white -z-10"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDivisions.map((div, idx) => {
              const Icon = ICON_MAP[div.icon] || Layers;
              return (
                <motion.div
                  key={div.slug}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
                >
                  <SpotlightTiltCard maxTilt={5} className="h-full">
                    <Link
                      href={`/services/${div.slug}/`}
                      className="liquid-glass kinetic-card rounded-2xl p-6 flex flex-col justify-between hover:border-sky-400/45 transition-all group h-full min-h-[250px]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-5">
                          <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#89AACC] group-hover:scale-110 group-hover:bg-[#89AACC]/15 transition-all">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-medium text-neutral-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                            {div.subServices.length} capabilities
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold tracking-tight text-white mb-2 flex items-center justify-between gap-2 group-hover:text-[#a8c6e5] transition-colors">
                          <span>{div.title}</span>
                          <span aria-hidden="true" className="text-neutral-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0 text-base">→</span>
                        </h3>
                        <p className="text-[13px] sm:text-sm font-light text-neutral-300 leading-relaxed">
                          {div.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-5 mt-4 border-t border-white/10">
                        {div.technologies.slice(0, 2).map((t) => (
                          <span key={t} className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-300">
                            {t}
                          </span>
                        ))}
                      </div>
                    </Link>
                  </SpotlightTiltCard>
                </motion.div>
              );
            })}
          </div>

          {divisionCategory === "all" && filteredDivisions.length > 6 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowAllDivisions((v) => !v)}
                className="interactive-press px-6 py-2.5 rounded-full liquid-glass border border-white/15 text-xs font-medium text-white hover:border-[#89AACC]/60 cursor-pointer"
              >
                {showAllDivisions
                  ? "Show Featured 6 Divisions"
                  : `Show All ${filteredDivisions.length} Divisions (+${filteredDivisions.length - 6} more)`}
              </button>
              <Link
                href="/services/"
                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#89AACC] hover:text-white transition-colors"
              >
                Compare Full Directory →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 5. SOLUTIONS FOR EVERY NEED */}
      <section className="cv-auto relative w-full bg-[#0b0e15] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="max-w-[1200px] mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-400 uppercase tracking-[0.22em] mb-2">
                <span className="w-6 h-px bg-[#89AACC]/60" />
                <span>Solutions by Requirement</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
                <SplitTextSlideDown text="Solutions for" trigger="inView" stagger={0.02} />{" "}
                <SplitTextSlideDown
                  text="every need"
                  trigger="inView"
                  delay={0.16}
                  stagger={0.022}
                  className="font-display italic"
                  letterClassName="accent-text-gradient"
                />
              </h2>
            </div>
            <Link href="/solutions/" className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              View All 14 Pathways <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Interactive Quick Solution Finder */}
          <div className="liquid-glass-strong rounded-2xl p-6 sm:p-8 border border-white/15 mb-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#89AACC]">
                  Interactive Solution Finder
                </div>
                <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-white mt-0.5">
                  Pick your goal to see what you get &amp; how we build it
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Solution Goals">
                {SOLUTION_GOALS.map((g) => {
                  const isSel = g.id === goalId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={isSel}
                      onClick={() => setGoalId(g.id)}
                      className={`relative px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isSel
                          ? "text-black font-semibold"
                          : "bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white"
                      }`}
                    >
                      {isSel && (
                        <motion.span
                          layoutId="homeSolGoalPill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-white -z-10"
                        />
                      )}
                      <span className="relative z-10">{g.tab}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeGoal.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-8 space-y-3">
                  <h4 className="text-xl sm:text-2xl font-semibold text-white">{activeGoal.title}</h4>
                  <p className="text-sm text-neutral-200 leading-relaxed">
                    <span className="text-[#89AACC] font-medium">In plain terms: </span>
                    {activeGoal.simple}
                  </p>
                  <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    <span className="text-neutral-200 font-medium">Under the hood: </span>
                    {activeGoal.technical}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {activeGoal.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono-tech text-[#a8c6e5]"
                      >
                        {tech}
                      </span>
                    ))}
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300">
                      Typical timeline: {activeGoal.timeline}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-2.5">
                  <Link
                    href={`/contact/?service=${encodeURIComponent(activeGoal.contactService)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full accent-gradient text-black font-semibold text-xs hover:opacity-95 transition-opacity"
                  >
                    Discuss This Solution <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={activeGoal.serviceHref}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-full bg-white/5 border border-white/10 hover:border-[#89AACC]/60 text-xs text-neutral-200 hover:text-white transition-colors"
                    >
                      Service Specs
                    </Link>
                    <Link
                      href={activeGoal.estimatorHref}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-full bg-white/5 border border-white/10 hover:border-[#89AACC]/60 text-xs text-[#89AACC] hover:text-white transition-colors"
                    >
                      Cost Range
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SOLUTIONS_FOR_EVERY_NEED.slice(0, 6).map((sol) => (
              <Link
                key={sol.need}
                href={`/services/${sol.targetServiceSlug}/`}
                className="liquid-glass kinetic-card rounded-2xl p-5 border border-white/10 group flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-sky-200 transition-colors mb-1.5">
                    {sol.enquiryService}
                  </h3>
                  <p className="text-[13px] text-slate-400 leading-relaxed">{sol.summary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-medium text-sky-300">
                  <span>Explore service</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROPRIETARY PRODUCTS */}
      <section className="cv-auto relative w-full bg-[#06080d] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="default" />
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-400 uppercase tracking-[0.22em] mb-2">
                <span className="w-6 h-px bg-[#89AACC]/60" />
                <span>Software Platforms</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
                Products &amp; <span className="font-display italic accent-text-gradient">R&amp;D</span>
              </h2>
            </div>
            <Link href="/products/" className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              Explore All Products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((prod) => {
              const isFeaturedLive = prod.status === "Beta";
              return (
              <SpotlightTiltCard
                key={prod.slug}
                maxTilt={4.5}
                className={`h-full ${isFeaturedLive ? "md:col-span-2 lg:col-span-2" : ""}`}
              >
                <Link
                  href={`/products/${prod.slug}/`}
                  className={`liquid-glass kinetic-card rounded-2xl p-6 border ${
                    isFeaturedLive
                      ? "border-sky-400/35 bg-gradient-to-br from-sky-500/[0.07] via-[#0d111a]/90 to-[#0d111a]/90"
                      : "border-white/10"
                  } hover:border-sky-400/55 transition-all flex flex-col justify-between h-full group`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-tech font-medium uppercase tracking-wider text-sky-300/90">
                        {isFeaturedLive ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                        ) : null}
                        {isFeaturedLive ? "Live Beta · Try in Browser" : "Karvion Suite"}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(prod.status)}`}>
                        {prod.status}
                      </span>
                    </div>
                    <h3 className={`${isFeaturedLive ? "text-2xl" : "text-xl"} font-semibold tracking-tight text-white mb-2 group-hover:text-sky-200 transition-colors flex items-center justify-between gap-2`}>
                      <span>{prod.name}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </h3>
                    <p className="text-[13px] sm:text-sm text-slate-300 leading-relaxed mb-4 max-w-xl">{prod.tagline}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                    <div className="flex flex-wrap gap-1.5">
                      {prod.techStack.slice(0, isFeaturedLive ? 5 : 3).map((t) => (
                        <span key={t} className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-slate-300">
                          {t}
                        </span>
                      ))}
                    </div>
                    {isFeaturedLive ? (
                      <span className="text-xs font-medium text-sky-300 inline-flex items-center gap-1 whitespace-nowrap">
                        Open Specs <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    ) : null}
                  </div>
                </Link>
              </SpotlightTiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. VERIFIED PROJECTS + INTERACTIVE 3D GSAP CARDSWAP PERSPECTIVE STACK */}
      <section className="cv-auto relative w-full bg-[#0b0e15] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="intense" />
        <LightRays
          raysOrigin="top-right"
          raysColor="#89AACC"
          raysSpeed={0.65}
          lightSpread={1.15}
          rayLength={1.45}
          pulsating={true}
          fadeDistance={1.05}
          saturation={0.9}
          followMouse={true}
          mouseInfluence={0.1}
          noiseAmount={0.02}
          distortion={0.03}
          className="opacity-45 z-0"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-neutral-400 uppercase tracking-[0.22em] mb-2">
                <span className="w-6 h-px bg-[#89AACC]/60" />
                <span>Engineering Builds</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
                Featured <span className="font-display italic accent-text-gradient">engineering builds</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/projects/" className="px-4 py-2 rounded-full liquid-glass text-xs text-white hover:border-sky-400/55 whitespace-nowrap">
                All Projects ({projects.length})
              </Link>
              <Link href="/case-studies/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 hover:text-white whitespace-nowrap">
                Case Studies
              </Link>
            </div>
          </div>

          {deckProjects.length >= 2 && (
            <ScrollScaleReveal>
            <div className="liquid-glass-strong rounded-2xl p-6 sm:p-10 border border-white/15 overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
                    0{activeCardIdx + 1} of 0{deckProjects.length} · Featured Architecture
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight">
                    {activeDeckProject?.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
                    {activeDeckProject?.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDeckProject?.technologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-[#a8c6e5]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <LightBeamButton
                      onClick={() => swapRef.current?.swapNext()}
                      innerClassName="accent-gradient text-black font-semibold px-5 py-2.5 text-xs min-h-[40px]"
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      <span>Next Architecture</span>
                    </LightBeamButton>
                    {activeDeckProject ? (
                      <Link
                        href={`/projects/${activeDeckProject.slug}/`}
                        className="interactive-press px-5 py-2.5 rounded-full liquid-glass text-xs text-white hover:border-[#89AACC]/60 inline-flex items-center gap-1.5"
                      >
                        <span>Inspect Spec</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#89AACC]" />
                      </Link>
                    ) : null}
                  </div>
                  <p className="text-[11px] font-medium text-neutral-400">
                    Hover deck to pause · Click any card to advance
                  </p>
                </div>

                <div className="lg:col-span-7 min-w-0 overflow-hidden flex justify-center lg:justify-end pt-10 pb-6 pr-2 sm:pr-12">
                  <div className="relative w-full max-w-[430px] h-[330px] sm:h-[360px] flex items-center justify-center">
                    <CardSwap
                      ref={swapRef}
                      width={360}
                      height={290}
                      cardDistance={30}
                      verticalDistance={32}
                      delay={4600}
                      pauseOnHover={true}
                      skewAmount={4}
                      easing="elastic"
                      onActiveChange={setActiveCardIdx}
                      onCardClick={() => swapRef.current?.swapNext()}
                    >
                      {deckProjects.map((proj, pIdx) => (
                        <Card
                          key={proj.slug}
                          className="p-0 overflow-hidden cursor-pointer border border-white/20 hover:border-[#89AACC]/70 transition-colors flex flex-col justify-between bg-[#101115]"
                        >
                          <div className="h-36 bg-[#06080d] border-b border-white/10 overflow-hidden relative">
                            <img
                              src={proj.imageUrl.startsWith("/images/projects/") ? `${proj.imageUrl}?v=2` : proj.imageUrl}
                              alt={`${proj.title} architecture diagram`}
                              width={800}
                              height={450}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="font-medium text-[10px] uppercase tracking-wider text-sky-300 truncate">
                                  {proj.category}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full font-mono-tech text-[9.5px] border shrink-0 whitespace-nowrap ${statusBadgeClass(proj.status)}`}>
                                  /0{pIdx + 1} · {proj.status}
                                </span>
                              </div>
                              <h4 className="text-lg font-semibold tracking-tight text-white line-clamp-2">
                                {proj.title}
                              </h4>
                            </div>
                            <div className="flex flex-wrap gap-1.5 pt-2">
                              {proj.technologies.slice(0, 3).map((t) => (
                                <span
                                  key={t}
                                  className="px-2 py-0.5 bg-white/5 border border-white/10 rounded-full font-mono-tech text-[9px] text-neutral-300"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </CardSwap>
                  </div>
                </div>
              </div>
            </div>
            </ScrollScaleReveal>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondaryProjects.map((proj) => (
              <SpotlightTiltCard key={proj.slug} maxTilt={4}>
                <Link
                  href={`/projects/${proj.slug}/`}
                  className="liquid-glass rounded-2xl overflow-hidden border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col h-full group"
                >
                  <div className="h-44 bg-[#06080d] relative overflow-hidden border-b border-white/[0.08]">
                    <img
                      src={proj.imageUrl.startsWith("/images/projects/") ? `${proj.imageUrl}?v=2` : proj.imageUrl}
                      alt={`${proj.title} architecture diagram`}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-sky-300 truncate">{proj.category}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium border shrink-0 whitespace-nowrap ${statusBadgeClass(proj.status)}`}>
                          {proj.status}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-white group-hover:text-sky-200 transition-colors">
                        {proj.title}
                      </h3>
                      <p className="text-[13px] text-neutral-400 mt-1 leading-relaxed">{proj.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {proj.technologies.slice(0, 3).map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-mono-tech text-neutral-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </SpotlightTiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE KARVION & PROCESS */}
      <section className="cv-auto relative w-full bg-[#06080d] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="relative z-10 max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <MotionReveal className="lg:col-span-6 space-y-5">
            <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#89AACC]">
              Why Karvion Technologies
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
              Security-first engineering{" "}
              <span className="font-display italic accent-text-gradient">from discovery to production</span>
            </h2>
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WHY_CHOOSE_POINTS.slice(0, 6).map((pt) => (
                <StaggerItem key={pt.title}>
                  <div className="liquid-glass rounded-2xl p-4 border border-white/10 hover:border-[#89AACC]/40 transition-colors h-full">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-white mb-1 before:content-[''] before:w-2 before:h-2 before:rounded-full before:bg-emerald-400 before:shrink-0">
                      {pt.title}
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">{pt.description}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </MotionReveal>

          <MotionReveal delay={0.1} className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#89AACC]">
                Delivery &amp; Engagement
              </div>
              <Link href="/how-we-work/" className="text-xs font-medium text-[#89AACC] hover:underline whitespace-nowrap shrink-0">
                Full Lifecycle →
              </Link>
            </div>
            <DeliveryMilestoneScrubber compact />
            <div className="flex flex-wrap gap-2">
              {ENGAGEMENT_MODELS.slice(0, 3).map((m) => (
                <span key={m.name} className="px-3 py-1 rounded-full liquid-glass text-[11px] text-neutral-300 border border-white/10">
                  {m.name}
                </span>
              ))}
            </div>
          </MotionReveal>
        </div>

        {/* Verified Delivery Proof & Client Reviews */}
        <ScrollTiltShowcase className="relative z-10 max-w-[1200px] mx-auto mt-10 pt-10 border-t border-white/10 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SpotlightTiltCard maxTilt={6}>
              <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 h-full">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
                  <CountUpMetric value={divisions.length} />
                </div>
                <div className="text-[10px] sm:text-[11px] font-medium text-neutral-400 uppercase tracking-[0.04em] sm:tracking-wider leading-snug mt-1">Specialized Divisions</div>
              </div>
            </SpotlightTiltCard>
            <SpotlightTiltCard maxTilt={6}>
              <div className="liquid-glass rounded-2xl p-3.5 sm:p-5 border border-white/10 h-full">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
                  <CountUpMetric value={projects.length} />
                </div>
                <div className="text-[10px] sm:text-[11px] font-medium text-neutral-400 uppercase tracking-[0.04em] sm:tracking-wider leading-snug mt-1">Documented Architectures</div>
              </div>
            </SpotlightTiltCard>
            <SpotlightTiltCard maxTilt={6}>
              <div className="liquid-glass rounded-2xl p-3.5 sm:p-5 border border-white/10 h-full">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
                  <CountUpMetric value={products.length} />
                </div>
                <div className="text-[10px] sm:text-[11px] font-medium text-neutral-400 uppercase tracking-[0.04em] sm:tracking-wider leading-snug mt-1">Proprietary Platforms</div>
              </div>
            </SpotlightTiltCard>
            <SpotlightTiltCard maxTilt={6}>
              <div className="liquid-glass rounded-2xl p-3.5 sm:p-5 border border-white/10 h-full">
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#a8c6e5] tabular-nums">4–12h</div>
                <div className="text-[10px] sm:text-[11px] font-medium text-neutral-400 uppercase tracking-[0.04em] sm:tracking-wider leading-snug mt-1">Typical Enquiry Response</div>
              </div>
            </SpotlightTiltCard>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.slice(0, 3).map((t) => (
                <div key={t.id} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                  <p className="text-[13px] sm:text-sm text-neutral-200 font-light leading-relaxed">&ldquo;{t.feedback}&rdquo;</p>
                  <div className="pt-3 border-t border-white/10">
                    <div className="text-xs font-semibold text-white">{t.clientName}</div>
                    <div className="text-[11px] font-medium text-[#89AACC]">
                      {t.role} · {t.organization}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">Verified Delivery Governance</div>
                <p className="text-[13px] sm:text-sm text-neutral-300">
                  Every client engagement includes milestone acceptance, full source-code ownership, and post-launch documentation—we publish client testimonials only with explicit written permission.
                </p>
              </div>
              <Link
                href="/case-studies/"
                className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-white hover:border-[#89AACC]/60 shrink-0"
              >
                Inspect Case Studies →
              </Link>
            </div>
          )}
        </ScrollTiltShowcase>
      </section>

      {/* 8B. ENGINEERING UTILITIES & INTERACTIVE SCOPING */}
      <section className="cv-auto relative w-full bg-[#0b0e15] border-t border-white/[0.06] text-white py-12 md:py-14 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#89AACC] mb-2">
                Engineering Utilities &amp; Scoping
              </div>
              <h2 className="text-2xl sm:text-4xl font-medium tracking-tight text-white">
                Self-service engineering <span className="font-display italic accent-text-gradient">tools &amp; scoping</span>
              </h2>
            </div>
            <Link href="/assistant/" className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              Open Company Assistant <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StaggerItem>
              <Link href="/free-tools/" className="liquid-glass card-elevate interactive-press rounded-2xl p-5 border border-white/10 space-y-2 block h-full">
                <Wrench className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Free Dev Tools</div>
                <p className="text-[13px] text-neutral-400 leading-relaxed">Security headers, DNS, JWT, JSON &amp; CIDR</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/free-seo-tools/" className="liquid-glass card-elevate interactive-press rounded-2xl p-5 border border-white/10 space-y-2 block h-full">
                <Search className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Free SEO Tools</div>
                <p className="text-[13px] text-neutral-400 leading-relaxed">Meta/SERP, sitemap, robots &amp; JSON-LD</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/project-estimator/" className="liquid-glass card-elevate interactive-press rounded-2xl p-5 border border-white/10 space-y-2 block h-full">
                <Calculator className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Cost Estimator</div>
                <p className="text-[13px] text-neutral-400 leading-relaxed">Indicative project scope &amp; budget ranges</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/project-planner/" className="liquid-glass card-elevate interactive-press rounded-2xl p-5 border border-white/10 space-y-2 block h-full">
                <Compass className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Project Planner</div>
                <p className="text-[13px] text-neutral-400 leading-relaxed">Build &amp; export a structured spec brief</p>
              </Link>
            </StaggerItem>
            <StaggerItem className="sm:col-span-2 lg:col-span-1">
              <Link href="/security-center/" className="liquid-glass card-elevate interactive-press rounded-2xl p-5 border border-white/10 space-y-2 block h-full">
                <Shield className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Security Centre</div>
                <p className="text-[13px] text-neutral-400 leading-relaxed">Hardening checklists &amp; RoE standards</p>
              </Link>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 9. TECHNICAL INSIGHTS & NEWSLETTER */}
      <section className="cv-auto relative w-full bg-[#06080d] border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#89AACC] mb-2">
                Knowledge &amp; Guides
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
                Latest engineering <span className="font-display italic accent-text-gradient">notes &amp; guides</span>
              </h2>
            </div>
            <Link href="/blog/" className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              Browse Blog ({posts.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.slice(0, 3).map((post) => (
              <StaggerItem key={post.slug}>
                <Link
                  href={`/blog/${post.slug}/`}
                  className="liquid-glass card-elevate rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between group h-full"
                >
                  <div>
                    {post.imageUrl ? (
                      <div className="h-40 bg-[#0b0d12] overflow-hidden border-b border-white/10">
                        <img
                          src={post.imageUrl.startsWith("/images/projects/") ? `${post.imageUrl}?v=2` : post.imageUrl}
                          alt={post.imageAlt || `${post.title} visual`}
                          width={800}
                          height={450}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : null}
                    <div className="p-5 pb-3">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-2">
                        {post.category} · {post.readingTime}
                      </div>
                      <h3 className="text-base font-medium text-white group-hover:text-[#a8c6e5] mb-2 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-[13px] text-neutral-400 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 mx-5 mb-2 border-t border-white/10 text-xs font-medium text-neutral-300 flex items-center justify-between">
                    <span>{post.contentType}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#89AACC] group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <MotionReveal>
            <NewsletterBox />
          </MotionReveal>
        </div>
      </section>

      {/* 9B. VERIFIED ENTITY OVERVIEW & ESSENTIAL FAQS (CRAWLABLE GEO SUMMARY) */}
      <section className="cv-auto relative w-full bg-[#0b0e15] border-t border-white/[0.06] text-white py-12 md:py-14 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-8">
          <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#89AACC]">
                Organization Overview
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                KARVION TECHNOLOGIES — India &amp; Global Digital Engineering
              </h2>
              <p className="text-[13px] sm:text-sm text-neutral-300 font-light leading-relaxed">
                <strong className="text-white font-medium">KARVION TECHNOLOGIES</strong> is an Information Technology
                and Digital Engineering company based in <strong className="text-white font-medium">India</strong>,
                founded by{" "}
                <Link href="/about/arjun-kahar/" className="text-[#89AACC] hover:underline font-medium">
                  {FOUNDER_PROFILE.name} ({FOUNDER_PROFILE.role})
                </Link>
                . Operating globally via{" "}
                <span className="font-mono-tech text-neutral-200">https://www.karviontechnologies.in/</span>, we
                deliver Artificial Intelligence development, custom software, web &amp; mobile apps, REST APIs,
                cybersecurity, game development, and authorized reverse engineering.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <Link href="/company-profile/" className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-medium text-[#89AACC] uppercase tracking-wider">Official Profile</div>
                <div className="text-white font-medium mt-0.5">Company Profile (India) →</div>
              </Link>
              <Link href="/about/arjun-kahar/" className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-medium text-[#89AACC] uppercase tracking-wider">Founder &amp; CEO</div>
                <div className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.name} →</div>
              </Link>
              <Link href="/about/" className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-medium text-[#89AACC] uppercase tracking-wider">Organization</div>
                <div className="text-white font-medium mt-0.5">About Karvion →</div>
              </Link>
              <Link href="/faq/" className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-medium text-[#89AACC] uppercase tracking-wider">Answers</div>
                <div className="text-white font-medium mt-0.5">Full FAQ Hub →</div>
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4 px-1">
              <h3 className="text-sm font-medium uppercase tracking-[0.16em] text-neutral-300">
                Frequently Asked Questions
              </h3>
              <Link href="/faq/" className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1">
                All Questions <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {HOME_ENTITY_FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.question}
                    className={`liquid-glass rounded-2xl border transition-colors ${
                      isOpen ? "border-[#89AACC]/40 bg-white/[0.03]" : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-[15px] font-semibold text-white">{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#89AACC] shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <motion.div
                      initial={false}
                      animate={{
                        height: isOpen ? "auto" : 0,
                        opacity: isOpen ? 1 : 0,
                      }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-[13px] sm:text-sm text-neutral-300 font-light leading-relaxed border-t border-white/[0.06] pt-3">
                        {item.answer}
                      </p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. FINAL CONVERSION CTA */}
      <section className="cv-auto relative w-full bg-[#06080d] border-t border-white/[0.06] text-white py-20 md:py-24 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-12 relative z-10" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="cta-orbit-ring pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] opacity-65"
        />
        <div
          aria-hidden="true"
          className="cta-orbit-ring-reverse pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] opacity-55"
        />
        <LightRays
          raysOrigin="top-center"
          raysColor="#7cc4fa"
          raysSpeed={0.75}
          lightSpread={1.15}
          rayLength={1.55}
          pulsating={true}
          fadeDistance={1.15}
          saturation={0.9}
          followMouse={true}
          mouseInfluence={0.1}
          noiseAmount={0.02}
          distortion={0.03}
          className="opacity-50 z-0"
        />
        <div className="relative z-10 max-w-[900px] mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-sky-400/25 text-[11px] font-tech font-medium uppercase tracking-[0.18em] text-sky-300">
            Start a Project
          </div>
          <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.032em] text-white leading-tight">
            Let&apos;s build something <span className="font-tech font-semibold accent-text-gradient">reliable together</span>
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Share your requirements with{" "}
            <a href={`mailto:${officialEmail}`} className="text-sky-300 hover:underline font-mono-tech">
              {officialEmail}
            </a>{" "}
            or submit our structured scoping form for a prompt engineering review.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <MagneticWrap strength={0.2} maxOffset={5}>
              <LightBeamButton href="/contact/">
                <span>Request Project Quote</span>
                <ArrowUpRight className="w-4 h-4" />
              </LightBeamButton>
            </MagneticWrap>
            <MagneticWrap strength={0.16} maxOffset={4}>
              <Link
                href="/consultation/"
                className="liquid-glass interactive-press px-7 py-3.5 rounded-full text-xs sm:text-sm text-white hover:border-sky-400/55"
              >
                Book Technical Consultation
              </Link>
            </MagneticWrap>
          </div>
        </div>
      </section>
    </>
  );
}
