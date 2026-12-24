"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Binary,
  Bot,
  Calculator,
  CheckCircle2,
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
  Sparkles,
  Webhook,
  Wrench,
} from "lucide-react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { ArchitectureShowcase } from "@/components/ArchitectureShowcase";
import CardSwap, { Card, CardSwapHandle } from "@/components/CardSwap";
import { CorporateOrbitCrest } from "@/components/CorporateOrbitCrest";
import { CyberMeshCanvas } from "@/components/CyberMeshCanvas";
import { HeroAnnouncementBar } from "@/components/HeroAnnouncementBar";
import { LightBeamButton } from "@/components/LightBeamButton";
import {
  CountUpMetric,
  MotionReveal,
  SplitTextSlideDown,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { NewsletterBox } from "@/components/NewsletterBox";
import { SpotlightTiltCard } from "@/components/SpotlightTiltCard";
import { VpsOperationsShowcase } from "@/components/VpsOperationsShowcase";

const LightRays = dynamic(() => import("@/components/LightRays"), { ssr: false });
import type { AnnouncementItem, BlogPost, ProductItem, ProjectItem, ServiceDivision, TestimonialItem } from "@/lib/types";
import {
  DIVISION_CATEGORIES,
  DivisionCategoryId,
  filterDivisions,
} from "@/data/divisionFilters";
import {
  COMPANY_ABOUT,
  DELIVERY_PROCESS_STEPS,
  ENGAGEMENT_MODELS,
  FOUNDER_PROFILE,
  HOME_ENTITY_FAQS,
  SOLUTIONS_FOR_EVERY_NEED,
  WHY_CHOOSE_POINTS,
} from "@/data/company";

const HERO_BACKDROP_GRADIENT =
  "radial-gradient(ellipse at 24% 24%, rgba(137,170,204,0.18) 0%, rgba(78,133,191,0.08) 46%, #0a0a0a 85%)";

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
  Sparkles,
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
  const filteredDivisions = filterDivisions(divisions, divisionCategory);
  const visibleDivisions =
    divisionCategory === "all" && !showAllDivisions ? filteredDivisions.slice(0, 6) : filteredDivisions;

  const deckProjects = projects.slice(0, 4);
  const secondaryProjects = projects.length > 4 ? projects.slice(4, 7) : projects.slice(0, 3);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const swapRef = useRef<CardSwapHandle>(null);
  const activeDeckProject = deckProjects[activeCardIdx] || deckProjects[0];

  useEffect(() => {
    const id = setInterval(() => setRoleIdx((i) => (i + 1) % ROTATING_PRACTICES.length), 2600);
    return () => clearInterval(id);
  }, []);

  const heroContent = (
    <div className="relative z-10 max-w-[1200px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      {/* Left Hero Column */}
      <div className="lg:col-span-7 min-w-0 flex flex-col items-start text-left">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-mono-tech uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#89AACC] mb-5 max-w-full">
          <span className="w-6 sm:w-7 h-px bg-[#89AACC]/60 shrink-0" />
          <span>KARVION TECHNOLOGIES · GLOBAL ENGINEERING &amp; SECURITY</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-medium leading-[1.04] tracking-tight text-white mb-5 drop-shadow-2xl max-w-full">
          <SplitTextSlideDown text="Engineering Secure, Intelligent" stagger={0.018} duration={0.36} />{" "}
          <SplitTextSlideDown
            text="Digital Solutions"
            delay={0.14}
            stagger={0.022}
            duration={0.38}
            className="font-display italic"
            letterClassName="accent-text-gradient"
          />
        </h1>

        <p className="text-lg sm:text-2xl text-neutral-200 font-light mb-4 max-w-2xl min-h-[3.6rem] sm:min-h-[2.2rem]">
          Architecting{" "}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={roleIdx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="font-display italic text-[#a8c6e5] inline-block px-1"
            >
              {ROTATING_PRACTICES[roleIdx]}
            </motion.span>
          </AnimatePresence>{" "}
          for organizations worldwide.
        </p>

        <p className="text-sm sm:text-base text-neutral-300 max-w-xl font-light leading-relaxed mb-8">
          Karvion Technologies partners with startups, enterprises, and product teams worldwide to build custom
          software, production AI systems, resilient APIs, managed cloud infrastructure, and authorized cybersecurity.
        </p>

        <div className="flex flex-wrap items-center gap-3.5 mb-6 w-full pointer-events-auto">
          <LightBeamButton href="/contact/">
            <span>Start a Project</span>
            <ArrowUpRight className="w-4 h-4" />
          </LightBeamButton>
          <Link
            href="/services/"
            className="liquid-glass interactive-press rounded-full inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium px-6 py-3.5 text-white hover:border-[#89AACC]/60 min-h-[44px]"
          >
            <span>Explore 14 Divisions</span>
            <ArrowRight className="w-4 h-4 text-[#89AACC]" />
          </Link>
          <Link
            href="/company-profile/"
            className="liquid-glass interactive-press rounded-full inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium px-5 py-3.5 text-neutral-200 hover:text-white min-h-[44px]"
          >
            <span>Company Profile</span>
          </Link>
        </div>

        {/* Verified Governance & Trust Strip */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono-tech text-neutral-400">
          {[
            "Written RoE Security Governance",
            "Milestone-Based Delivery",
            "Full IP & Source Handover",
          ].map((badge) => (
            <span key={badge} className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{badge}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Right Hero Column: Executive Practice & Architecture Brief */}
      <div className="lg:col-span-5 min-w-0 pointer-events-auto">
        <SpotlightTiltCard maxTilt={5}>
          <div className="liquid-glass-strong border-beam rounded-3xl p-6 border border-white/15 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <span className="text-[11px] font-mono-tech text-[#89AACC] uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
                Core Engineering Practice
              </span>
              <span className="text-[10px] font-mono-tech text-neutral-400 uppercase">INDIA · GLOBAL</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/services/software-development/"
                className="interactive-press p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 group"
              >
                <Cpu className="w-4 h-4 text-[#89AACC] mb-2 transition-transform duration-200 group-hover:scale-110" />
                <div className="text-xs font-semibold text-white">Software &amp; SaaS</div>
                <p className="text-[11px] text-neutral-400 mt-0.5">Multi-tenant platforms &amp; APIs</p>
              </Link>
              <Link
                href="/services/ai-development/"
                className="interactive-press p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 group"
              >
                <Sparkles className="w-4 h-4 text-[#89AACC] mb-2 transition-transform duration-200 group-hover:scale-110" />
                <div className="text-xs font-semibold text-white">Applied AI &amp; RAG</div>
                <p className="text-[11px] text-neutral-400 mt-0.5">Grounded agents &amp; pipelines</p>
              </Link>
              <Link
                href="/services/cybersecurity/"
                className="interactive-press p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 group"
              >
                <Shield className="w-4 h-4 text-[#89AACC] mb-2 transition-transform duration-200 group-hover:scale-110" />
                <div className="text-xs font-semibold text-white">Authorized Security</div>
                <p className="text-[11px] text-neutral-400 mt-0.5">Pentesting &amp; OWASP audits</p>
              </Link>
              <Link
                href="/vps-cloud/"
                className="interactive-press p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 group"
              >
                <Cloud className="w-4 h-4 text-[#89AACC] mb-2 transition-transform duration-200 group-hover:scale-110" />
                <div className="text-xs font-semibold text-white">Cloud &amp; VPS Ops</div>
                <p className="text-[11px] text-neutral-400 mt-0.5">Hardened Linux, Docker &amp; TLS</p>
              </Link>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">Technical Discovery</div>
                <div className="text-xs text-neutral-200">Schedule an architecture or security scope review</div>
              </div>
              <Link
                href="/consultation/"
                className="interactive-press px-3.5 py-2 rounded-full accent-gradient text-black font-semibold text-xs shrink-0 hover:opacity-95"
              >
                Consult
              </Link>
            </div>
          </div>
        </SpotlightTiltCard>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. CYBER-CONSTELLATION HERO */}
      <section className="relative w-full min-h-[92vh] bg-[#0a0a0a] text-white overflow-hidden flex flex-col">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: HERO_BACKDROP_GRADIENT }}
          aria-hidden="true"
        />
        <CyberMeshCanvas theme="cyber-mesh" />
        <div className="relative z-20 w-full pt-[74px] md:pt-[80px]">
          <HeroAnnouncementBar initialAnnouncements={announcements} />
        </div>
        <div className="relative z-[6] w-full flex-1 flex items-center pt-8 md:pt-10 pb-16 px-6 md:px-12">
          <div className="relative z-10 w-full">{heroContent}</div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#0a0a0a] pointer-events-none z-[7]"
          aria-hidden="true"
        />
      </section>

      {/* 2. INTERACTIVE 4-LAYER SYSTEM ARCHITECTURE SHOWCASE */}
      <ArchitectureShowcase />

      {/* 2B. INTERACTIVE VPS MANAGEMENT, UPDATES & SECURITY CHECKING */}
      <VpsOperationsShowcase />

      {/* 3. COMPANY OVERVIEW & CORE VALUES */}
      <section className="relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="default" />
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-[0.3em]">
                <span className="w-8 h-px bg-neutral-800" />
                <span>{"// COMPANY PROFILE"}</span>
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
              <CorporateOrbitCrest size="lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5"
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
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC] mb-1.5">
                    Our Mission
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC] mb-1.5">
                    Our Vision
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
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
                <div className="liquid-glass rounded-3xl p-6 border border-white/10">
                  <div className="text-xs font-mono-tech uppercase tracking-wider text-neutral-300 mb-4 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#89AACC]" />
                    Core Engineering Values
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {COMPANY_ABOUT.coreValues.map((v) => (
                      <div key={v.title} className="p-3 rounded-2xl bg-white/[0.025] border border-white/10">
                        <div className="text-xs font-semibold text-white mb-0.5">{v.title}</div>
                        <p className="text-[11px] text-neutral-400 leading-snug">{v.detail}</p>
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
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-[0.3em] mb-2">
                <span className="w-8 h-px bg-neutral-800" />
                <span>{"// SERVICES DIRECTORY"}</span>
              </div>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight">
                <SplitTextSlideDown text="Engineering" trigger="inView" stagger={0.02} />{" "}
                <SplitTextSlideDown
                  text="evolved"
                  trigger="inView"
                  delay={0.16}
                  stagger={0.024}
                  className="font-display italic"
                  letterClassName="accent-text-gradient"
                />
              </h2>
              <p className="text-sm md:text-base font-light text-neutral-400 mt-2 max-w-xl">
                Fourteen specialized technology divisions covering software, cybersecurity, AI, APIs, cloud,
                gaming, automation, and authorized software research.
              </p>
            </div>
            <Link
              href="/services/"
              className="interactive-press inline-flex items-center gap-2 rounded-full text-xs font-medium px-5 py-2.5 bg-[#141414] text-white hover:bg-[#1f1f1f] border border-white/15 shrink-0"
            >
              Browse Full Directory <ArrowUpRight className="w-3.5 h-3.5 text-[#89AACC]" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {DIVISION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setDivisionCategory(cat.id)}
                className={`interactive-press px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  divisionCategory === cat.id
                    ? "bg-white text-black font-semibold"
                    : "liquid-glass text-neutral-300 hover:text-white border border-white/10"
                }`}
              >
                {cat.label}
              </button>
            ))}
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
                      className="liquid-glass rounded-3xl p-6 flex flex-col justify-between hover:border-[#89AACC]/45 transition-all group h-full min-h-[250px]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-5">
                          <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#89AACC] group-hover:scale-110 group-hover:bg-[#89AACC]/15 transition-all">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-mono-tech text-neutral-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                            {div.subServices.length} capabilities
                          </span>
                        </div>
                        <h3 className="font-display italic text-2xl text-white mb-2 flex items-center justify-between gap-2">
                          <span>{div.title}</span>
                          <span aria-hidden="true" className="text-neutral-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0 text-base">→</span>
                        </h3>
                        <p className="text-xs sm:text-sm font-light text-neutral-300 leading-relaxed">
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
                className="px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono-tech text-[#89AACC] hover:text-white transition-colors"
              >
                Compare Full Directory →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 5. SOLUTIONS FOR EVERY NEED */}
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="max-w-[1200px] mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-[0.3em] mb-2">
                <span className="w-8 h-px bg-neutral-800" />
                <span>{"// SOLUTIONS BY REQUIREMENT"}</span>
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
            <Link href="/solutions/" className="text-xs font-mono-tech text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              View All 14 Pathways <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SOLUTIONS_FOR_EVERY_NEED.slice(0, 9).map((sol) => (
              <Link
                key={sol.need}
                href={`/services/${sol.targetServiceSlug}/`}
                className="liquid-glass rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/45 hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm sm:text-base font-medium text-white group-hover:text-[#89AACC] transition-colors mb-1.5">
                    &ldquo;{sol.need}&rdquo;
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{sol.summary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-tech text-[#89AACC]">
                  <span>{sol.enquiryService}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROPRIETARY PRODUCTS */}
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="default" />
        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-[0.3em] mb-2">
                <span className="w-8 h-px bg-neutral-800" />
                <span>{"// PROPRIETARY PLATFORMS"}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
                Products &amp; <span className="font-display italic accent-text-gradient">R&amp;D</span>
              </h2>
            </div>
            <Link href="/products/" className="text-xs font-mono-tech text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              Explore All Products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((prod) => (
              <SpotlightTiltCard key={prod.slug} maxTilt={5}>
                <Link
                  href={`/products/${prod.slug}/`}
                  className="liquid-glass rounded-3xl p-6 border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col justify-between h-full group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-mono-tech uppercase text-neutral-400">Karvion Suite</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech border ${statusBadgeClass(prod.status)}`}>
                        {prod.status}
                      </span>
                    </div>
                    <h3 className="font-display italic text-2xl text-white mb-1.5 group-hover:text-[#a8c6e5] transition-colors">
                      {prod.name}
                    </h3>
                    <p className="text-xs text-neutral-300 leading-relaxed mb-4">{prod.tagline}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                    {prod.techStack.slice(0, 3).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </Link>
              </SpotlightTiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 7. VERIFIED PROJECTS + INTERACTIVE 3D GSAP CARDSWAP PERSPECTIVE STACK */}
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="intense" />
        <LightRays
          raysOrigin="top-right"
          raysColor="#89AACC"
          raysSpeed={0.75}
          lightSpread={1.15}
          rayLength={1.55}
          pulsating={true}
          fadeDistance={1.05}
          saturation={1.0}
          followMouse={true}
          mouseInfluence={0.14}
          noiseAmount={0.03}
          distortion={0.04}
          className="opacity-70 z-0"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-[0.3em] mb-2">
                <span className="w-8 h-px bg-neutral-800" />
                <span>{"// DEPLOYED ARCHITECTURES & CLOUD BUILDS"}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
                Featured <span className="font-display italic accent-text-gradient">engineering builds</span>
              </h2>
            </div>
            <div className="flex gap-3">
              <Link href="/projects/" className="px-4 py-2 rounded-full liquid-glass text-xs text-white hover:border-[#89AACC]/50">
                All Projects ({projects.length})
              </Link>
              <Link href="/case-studies/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300 hover:text-white">
                Case Studies
              </Link>
            </div>
          </div>

          {deckProjects.length >= 2 && (
            <div className="liquid-glass-strong border-beam rounded-3xl p-6 sm:p-10 border border-white/15 overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
                    {"// 0"}{activeCardIdx + 1} OF 0{deckProjects.length} · INTERACTIVE 3D ARCHITECTURE DECK
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-display italic text-white leading-tight">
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
                  <p className="text-[10px] font-mono-tech uppercase text-neutral-500">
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
                          <div className="h-36 bg-[#0b0d12] border-b border-white/10 overflow-hidden relative">
                            <img
                              src={proj.imageUrl}
                              alt={`${proj.title} architecture diagram`}
                              width={800}
                              height={450}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                            <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] border ${statusBadgeClass(proj.status)}`}>
                              /0{pIdx + 1} · {proj.status}
                            </span>
                          </div>
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="font-mono-tech text-[10px] uppercase text-[#89AACC] mb-1">
                                {proj.category}
                              </div>
                              <h4 className="font-display italic text-xl text-white line-clamp-2">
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
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondaryProjects.map((proj) => (
              <SpotlightTiltCard key={proj.slug} maxTilt={4}>
                <Link
                  href={`/projects/${proj.slug}/`}
                  className="liquid-glass rounded-3xl overflow-hidden border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col h-full group"
                >
                  <div className="h-44 bg-[#0b0d12] relative overflow-hidden">
                    <img
                      src={proj.imageUrl}
                      alt={`${proj.title} architecture diagram`}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech border ${statusBadgeClass(proj.status)}`}>
                      {proj.status}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-[10px] font-mono-tech uppercase text-[#89AACC] mb-1">{proj.category}</div>
                      <h3 className="text-base font-semibold text-white group-hover:text-[#a8c6e5] transition-colors">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-neutral-400 mt-1">{proj.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {proj.technologies.slice(0, 3).map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-neutral-300">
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
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="relative z-10 max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <MotionReveal className="lg:col-span-6 space-y-5">
            <div className="text-xs font-mono-tech uppercase tracking-[0.28em] text-[#89AACC]">
              {"// WHY KARVION TECHNOLOGIES"}
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
              Security-first engineering{" "}
              <span className="font-display italic accent-text-gradient">from discovery to production</span>
            </h2>
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WHY_CHOOSE_POINTS.slice(0, 6).map((pt) => (
                <StaggerItem key={pt.title}>
                  <div className="liquid-glass rounded-2xl p-4 border border-white/10 hover:border-[#89AACC]/40 transition-colors h-full">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1 before:content-[''] before:w-2 before:h-2 before:rounded-full before:bg-emerald-400 before:shrink-0">
                      {pt.title}
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">{pt.description}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </MotionReveal>

          <MotionReveal delay={0.1} className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs font-mono-tech uppercase tracking-[0.28em] text-[#89AACC]">
                {"// DELIVERY & ENGAGEMENT"}
              </div>
              <Link href="/how-we-work/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
                Full Lifecycle →
              </Link>
            </div>
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              {DELIVERY_PROCESS_STEPS.slice(0, 4).map((st) => (
                <div key={st.step} className="flex items-start gap-3 border-b border-white/10 last:border-b-0 pb-3 last:pb-0">
                  <span className="font-mono-tech text-xs text-[#89AACC] font-bold shrink-0">{st.step}</span>
                  <div>
                    <div className="text-xs font-semibold text-white">{st.title}</div>
                    <p className="text-[11px] text-neutral-400 mt-0.5">{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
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
        <div className="relative z-10 max-w-[1200px] mx-auto mt-10 pt-10 border-t border-white/10 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-display italic accent-text-gradient">
                <CountUpMetric value={divisions.length} />
              </div>
              <div className="text-[11px] font-mono-tech text-neutral-400 uppercase mt-1">Specialized Divisions</div>
            </div>
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-display italic accent-text-gradient">
                <CountUpMetric value={projects.length} />
              </div>
              <div className="text-[11px] font-mono-tech text-neutral-400 uppercase mt-1">Documented Architectures</div>
            </div>
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-display italic accent-text-gradient">
                <CountUpMetric value={products.length} />
              </div>
              <div className="text-[11px] font-mono-tech text-neutral-400 uppercase mt-1">Proprietary Platforms</div>
            </div>
            <div className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-display italic accent-text-gradient">4–12h</div>
              <div className="text-[11px] font-mono-tech text-neutral-400 uppercase mt-1">Typical Enquiry Response</div>
            </div>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.slice(0, 3).map((t) => (
                <div key={t.id} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                  <p className="text-xs sm:text-sm text-neutral-200 font-light leading-relaxed">&ldquo;{t.feedback}&rdquo;</p>
                  <div className="pt-3 border-t border-white/10">
                    <div className="text-xs font-semibold text-white">{t.clientName}</div>
                    <div className="text-[11px] font-mono-tech text-[#89AACC]">
                      {t.role} · {t.organization}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-mono-tech uppercase text-[#89AACC]">VERIFIED DELIVERY GOVERNANCE</div>
                <p className="text-xs sm:text-sm text-neutral-300">
                  Every client engagement includes milestone acceptance, full source-code ownership, and post-launch documentation—we publish client testimonials only with explicit written permission.
                </p>
              </div>
              <Link
                href="/case-studies/"
                className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs font-mono-tech text-white hover:border-[#89AACC]/60 shrink-0"
              >
                Inspect Case Studies →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 8B. ENGINEERING UTILITIES & INTERACTIVE SCOPING */}
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-12 md:py-14 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono-tech uppercase tracking-[0.28em] text-[#89AACC] mb-2">
                {"// DIAGNOSTIC UTILITIES & PROJECT SCOPING"}
              </div>
              <h2 className="text-2xl sm:text-4xl font-medium tracking-tight text-white">
                Self-service engineering <span className="font-display italic accent-text-gradient">tools &amp; scoping</span>
              </h2>
            </div>
            <Link href="/assistant/" className="text-xs font-mono-tech text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              Launch Virtual Assistant <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StaggerItem>
              <Link href="/free-tools/" className="liquid-glass interactive-press rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/50 space-y-2 block h-full">
                <Wrench className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Free Dev Tools</div>
                <p className="text-xs text-neutral-400">Security headers, DNS, JWT, JSON &amp; CIDR</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/free-seo-tools/" className="liquid-glass interactive-press rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/50 space-y-2 block h-full">
                <Search className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Free SEO Tools</div>
                <p className="text-xs text-neutral-400">Meta/SERP, sitemap, robots &amp; JSON-LD</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/project-estimator/" className="liquid-glass interactive-press rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/50 space-y-2 block h-full">
                <Calculator className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Cost Estimator</div>
                <p className="text-xs text-neutral-400">Indicative project scope &amp; budget ranges</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/project-planner/" className="liquid-glass interactive-press rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/50 space-y-2 block h-full">
                <Compass className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Project Planner</div>
                <p className="text-xs text-neutral-400">Build &amp; export a structured spec brief</p>
              </Link>
            </StaggerItem>
            <StaggerItem>
              <Link href="/security-center/" className="liquid-glass interactive-press rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/50 space-y-2 block h-full">
                <Shield className="w-4 h-4 text-[#89AACC]" />
                <div className="text-sm font-semibold text-white">Security Centre</div>
                <p className="text-xs text-neutral-400">Hardening checklists &amp; RoE standards</p>
              </Link>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 9. TECHNICAL INSIGHTS & NEWSLETTER */}
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <AmbientBackdrop variant="subtle" />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono-tech uppercase tracking-[0.28em] text-[#89AACC] mb-2">
                {"// KNOWLEDGE & RESEARCH"}
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
                Latest engineering <span className="font-display italic accent-text-gradient">notes &amp; guides</span>
              </h2>
            </div>
            <Link href="/blog/" className="text-xs font-mono-tech text-[#89AACC] hover:text-white inline-flex items-center gap-1">
              Browse Blog ({posts.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.slice(0, 3).map((post) => (
              <StaggerItem key={post.slug}>
                <Link
                  href={`/blog/${post.slug}/`}
                  className="liquid-glass rounded-2xl overflow-hidden border border-white/10 hover:border-[#89AACC]/45 transition-all flex flex-col justify-between group h-full"
                >
                  <div>
                    {post.imageUrl ? (
                      <div className="h-40 bg-[#0b0d12] overflow-hidden border-b border-white/10">
                        <img
                          src={post.imageUrl}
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
                      <div className="text-[10px] font-mono-tech uppercase text-[#89AACC] mb-2">
                        {post.category} · {post.readingTime}
                      </div>
                      <h3 className="text-base font-medium text-white group-hover:text-[#a8c6e5] mb-2 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-xs text-neutral-400 line-clamp-3">{post.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 mx-5 mb-2 border-t border-white/10 text-[11px] font-mono-tech text-neutral-300 flex items-center justify-between">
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
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-12 md:py-14 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-8">
          <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-mono-tech uppercase tracking-[0.28em] text-[#89AACC]">
                {"// VERIFIED ENTITY SUMMARY"}
              </div>
              <h2 className="text-2xl sm:text-3xl font-display italic text-white">
                KARVION TECHNOLOGIES — India &amp; Global Digital Engineering
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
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
              <Link href="/company-profile/" className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-mono-tech text-[#89AACC] uppercase">Official Profile</div>
                <div className="text-white font-medium mt-0.5">Company Profile (India) →</div>
              </Link>
              <Link href="/about/arjun-kahar/" className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-mono-tech text-[#89AACC] uppercase">Founder &amp; CEO</div>
                <div className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.name} →</div>
              </Link>
              <Link href="/about/" className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-mono-tech text-[#89AACC] uppercase">Organization</div>
                <div className="text-white font-medium mt-0.5">About Karvion →</div>
              </Link>
              <Link href="/faq/" className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50">
                <div className="text-[10px] font-mono-tech text-[#89AACC] uppercase">Answers</div>
                <div className="text-white font-medium mt-0.5">Full FAQ Hub →</div>
              </Link>
            </div>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HOME_ENTITY_FAQS.map((item) => (
              <StaggerItem key={item.question}>
                <div className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-1.5 h-full">
                  <h3 className="text-sm font-semibold text-white">{item.question}</h3>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{item.answer}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 10. FINAL CONVERSION CTA */}
      <section className="cv-auto relative w-full bg-[#0a0a0a] text-white py-16 md:py-20 px-6 md:px-12 overflow-hidden">
        <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
        <LightRays
          raysOrigin="top-center"
          raysColor="#89AACC"
          raysSpeed={0.85}
          lightSpread={1.2}
          rayLength={1.7}
          pulsating={true}
          fadeDistance={1.15}
          saturation={1.0}
          followMouse={true}
          mouseInfluence={0.16}
          noiseAmount={0.03}
          distortion={0.04}
          className="opacity-85 z-0"
        />
        <div className="relative z-10 max-w-[900px] mx-auto text-center space-y-6">
          <div className="text-xs font-mono-tech uppercase tracking-[0.3em] text-[#89AACC]">
            {"// READY TO ENGINEER OR SECURE YOUR SYSTEMS?"}
          </div>
          <h2 className="text-4xl sm:text-6xl font-medium tracking-tight text-white leading-tight">
            Let&apos;s build something <span className="font-display italic accent-text-gradient">reliable together</span>
          </h2>
          <p className="text-sm text-neutral-300 max-w-xl mx-auto leading-relaxed">
            Share your requirements with{" "}
            <a href={`mailto:${officialEmail}`} className="text-[#89AACC] hover:underline font-mono-tech">
              {officialEmail}
            </a>{" "}
            or submit our structured scoping form for a prompt engineering review.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <LightBeamButton href="/contact/">
              <span>Request Project Quote</span>
              <ArrowUpRight className="w-4 h-4" />
            </LightBeamButton>
            <Link
              href="/consultation/"
              className="liquid-glass interactive-press px-7 py-3.5 rounded-full text-xs sm:text-sm text-white hover:border-[#89AACC]/60"
            >
              Book Technical Consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
