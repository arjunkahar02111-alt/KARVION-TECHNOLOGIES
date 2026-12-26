"use client";

import React, { useState } from "react";
import Link from "next/link";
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
  Search,
  Shield,
  Smartphone,
  Webhook,
  Wrench,
} from "lucide-react";
import { ArchitectureShowcase } from "@/components/ArchitectureShowcase";
import { HeroAnnouncementBar } from "@/components/HeroAnnouncementBar";
import { NewsletterBox } from "@/components/NewsletterBox";
import { VpsOperationsShowcase } from "@/components/VpsOperationsShowcase";
import type {
  AnnouncementItem,
  BlogPost,
  ProductItem,
  ProjectItem,
  ServiceDivision,
  TestimonialItem,
} from "@/lib/types";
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

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Shield,
  Cpu,
  Globe,
  Smartphone,
  Sparkles: Cpu,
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
    return "text-emerald-300 border-emerald-500/30 bg-emerald-500/10";
  }
  if (status === "Beta") {
    return "text-sky-300 border-sky-400/30 bg-sky-500/10";
  }
  return "text-amber-300 border-amber-400/30 bg-amber-500/10";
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
  const [divisionCategory, setDivisionCategory] = useState<DivisionCategoryId>("all");
  const [showAllDivisions, setShowAllDivisions] = useState(false);
  const filteredDivisions = filterDivisions(divisions, divisionCategory);
  const visibleDivisions =
    divisionCategory === "all" && !showAllDivisions ? filteredDivisions.slice(0, 6) : filteredDivisions;

  const featuredBuilds = projects.slice(0, 4);
  const [selectedBuildIdx, setSelectedBuildIdx] = useState(0);
  const activeBuild = featuredBuilds[selectedBuildIdx] || featuredBuilds[0];
  const secondaryProjects = projects.length > 4 ? projects.slice(4, 7) : projects.slice(0, 3);

  return (
    <>
      {/* 1. CLEAN ENTERPRISE HERO */}
      <section className="relative w-full bg-[#09090b] text-white overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(900px circle at 20% 0%, rgba(59,130,246,0.09) 0%, rgba(9,9,11,0) 65%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-20 w-full pt-[64px] md:pt-[68px]">
          <HeroAnnouncementBar initialAnnouncements={announcements} />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-12 pt-14 md:pt-20 pb-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd]">
                KARVION TECHNOLOGIES · INDIA &amp; GLOBAL
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-white">
                Reliable software, AI systems, and security built for real-world scale.
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl">
                We help startups and businesses design, build, and maintain custom web platforms, REST APIs, applied AI workflows, automation bots, and Linux cloud servers—backed by authorized security testing.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/contact/"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white text-black hover:bg-neutral-200 font-semibold text-sm px-6 py-3 transition-colors"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/services/"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#111318] border border-white/15 hover:border-white/30 text-sm font-medium px-5 py-3 text-white transition-colors"
                >
                  <span>Explore 14 Divisions</span>
                  <ArrowRight className="w-4 h-4 text-neutral-400" />
                </Link>
                <Link
                  href="/company-profile/"
                  className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-sm text-neutral-300 hover:text-white transition-colors"
                >
                  Company Profile
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-neutral-400">
                {[
                  "Signed Scope & Authorization",
                  "Milestone-Based Delivery",
                  "Full Source & IP Handover",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#111318] border border-white/12 p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                  <span className="text-xs font-medium text-white">Core Engineering Areas</span>
                  <span className="text-[11px] font-mono-tech text-neutral-400">4 Core Pillars</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href="/services/software-development/"
                    className="p-4 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors group"
                  >
                    <Cpu className="w-4 h-4 text-[#93c5fd] mb-2.5" />
                    <div className="text-sm font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                      Software &amp; SaaS
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      Web apps, APIs, and internal tools in Next.js, Node.js, and PostgreSQL.
                    </p>
                  </Link>
                  <Link
                    href="/services/ai-development/"
                    className="p-4 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors group"
                  >
                    <Bot className="w-4 h-4 text-[#93c5fd] mb-2.5" />
                    <div className="text-sm font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                      AI &amp; Automation
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      Document search (RAG), workflow bots, and FastAPI backends.
                    </p>
                  </Link>
                  <Link
                    href="/services/cybersecurity/"
                    className="p-4 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors group"
                  >
                    <Shield className="w-4 h-4 text-[#93c5fd] mb-2.5" />
                    <div className="text-sm font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                      Security &amp; Audits
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      Authorized pentesting, OWASP API checks, and server hardening.
                    </p>
                  </Link>
                  <Link
                    href="/vps-cloud/"
                    className="p-4 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors group"
                  >
                    <Cloud className="w-4 h-4 text-[#93c5fd] mb-2.5" />
                    <div className="text-sm font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                      Cloud &amp; VPS Ops
                    </div>
                    <p className="text-xs text-neutral-400 mt-1">
                      Ubuntu Linux servers, Docker isolation, SSL, and backups.
                    </p>
                  </Link>
                </div>

                <div className="p-4 rounded-xl bg-[#09090b] border border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-white">Need a quick scope check?</div>
                    <div className="text-xs text-neutral-400">Book a technical architecture or security review</div>
                  </div>
                  <Link
                    href="/consultation/"
                    className="px-3.5 py-2 rounded-lg bg-white text-black font-semibold text-xs shrink-0 hover:bg-neutral-200 transition-colors"
                  >
                    Consult
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SYSTEM ARCHITECTURE */}
      <ArchitectureShowcase />

      {/* 3. CLOUD & VPS OPERATIONS */}
      <VpsOperationsShowcase />

      {/* 4. COMPANY OVERVIEW & CORE VALUES */}
      <section className="relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-10">
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
              Company Overview
            </div>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white max-w-3xl">
              Practical engineering with clear documentation from day one
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 rounded-2xl bg-[#111318] p-6 sm:p-8 border border-white/10 space-y-5">
              <p className="text-base text-neutral-100 leading-relaxed">
                {COMPANY_ABOUT.intro}
              </p>
              {COMPANY_ABOUT.overviewParagraphs.map((p, idx) => (
                <p key={idx} className="text-sm text-neutral-300 leading-relaxed">
                  {p}
                </p>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#09090b] border border-white/10">
                  <div className="text-xs font-medium text-[#93c5fd] mb-1.5">Our Mission</div>
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#09090b] border border-white/10">
                  <div className="text-xs font-medium text-[#93c5fd] mb-1.5">Our Vision</div>
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
                </div>
              </div>
              <div className="pt-2 flex flex-wrap gap-5">
                <Link href="/about/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93c5fd] hover:text-white">
                  Read Full Company Overview <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link href="/mission-vision/" className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white">
                  Core Values &amp; Governance <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#111318] p-6 border border-white/10 space-y-4">
              <div className="text-xs font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#93c5fd]" />
                How We Operate
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COMPANY_ABOUT.coreValues.slice(0, 6).map((v) => (
                  <div key={v.title} className="p-3.5 rounded-xl bg-[#09090b] border border-white/10">
                    <div className="text-xs font-semibold text-white mb-1">{v.title}</div>
                    <p className="text-xs text-neutral-400 leading-relaxed">{v.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SERVICES DIRECTORY */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
                Services Directory
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                14 Engineering &amp; Security Divisions
              </h2>
              <p className="text-sm text-neutral-400 mt-2 max-w-2xl leading-relaxed">
                Choose a category to inspect what we deliver, the problems it solves, and the core technologies we use.
              </p>
            </div>
            <Link
              href="/services/"
              className="inline-flex items-center gap-2 rounded-lg text-xs font-medium px-4 py-2.5 bg-[#111318] text-white hover:border-white/30 border border-white/15 shrink-0 transition-colors"
            >
              Browse Full Directory <ArrowUpRight className="w-3.5 h-3.5 text-[#93c5fd]" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {DIVISION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setDivisionCategory(cat.id)}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  divisionCategory === cat.id
                    ? "bg-white text-black font-semibold"
                    : "bg-[#111318] text-neutral-300 hover:text-white border border-white/10"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDivisions.map((div) => {
              const Icon = ICON_MAP[div.icon] || Layers;
              return (
                <Link
                  key={div.slug}
                  href={`/services/${div.slug}/`}
                  className="rounded-2xl bg-[#111318] p-6 border border-white/10 hover:border-white/25 transition-colors flex flex-col justify-between group h-full"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#09090b] border border-white/10 flex items-center justify-center text-[#93c5fd]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono-tech text-neutral-400">
                        {div.subServices.length} capabilities
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2 flex items-center justify-between gap-2 group-hover:text-[#93c5fd] transition-colors">
                      <span>{div.title}</span>
                      <ArrowRight className="w-4 h-4 text-neutral-500 group-hover:text-white shrink-0" />
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                      {div.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-4 mt-4 border-t border-white/10">
                    {div.technologies.slice(0, 3).map((t) => (
                      <span key={t} className="px-2.5 py-0.5 rounded bg-[#09090b] border border-white/10 text-[11px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>

          {divisionCategory === "all" && filteredDivisions.length > 6 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowAllDivisions((v) => !v)}
                className="px-5 py-2.5 rounded-lg bg-[#111318] border border-white/15 text-xs font-medium text-white hover:border-white/30 cursor-pointer transition-colors"
              >
                {showAllDivisions
                  ? "Show Top 6 Divisions"
                  : `Show All ${filteredDivisions.length} Divisions`}
              </button>
              <Link
                href="/services/"
                className="px-5 py-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-[#93c5fd] hover:text-white transition-colors"
              >
                Compare Services →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 6. SOLUTIONS BY BUSINESS NEED */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
                Solutions by Goal
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                Start from what you want to achieve
              </h2>
            </div>
            <Link href="/solutions/" className="text-xs text-[#93c5fd] hover:text-white inline-flex items-center gap-1">
              View All 14 Pathways <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SOLUTIONS_FOR_EVERY_NEED.slice(0, 9).map((sol) => (
              <Link
                key={sol.need}
                href={`/services/${sol.targetServiceSlug}/`}
                className="rounded-xl bg-[#111318] p-5 border border-white/10 hover:border-white/25 transition-colors group flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#93c5fd] transition-colors mb-1.5">
                    {sol.need}
                  </h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{sol.summary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#93c5fd]">
                  <span>{sol.enquiryService}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PROPRIETARY PRODUCTS */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
                Products &amp; R&amp;D
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                In-house software platforms
              </h2>
              <p className="text-sm text-neutral-400 mt-2 max-w-xl">
                Tools developed at Karvion Technologies, each listed with its current release stage.
              </p>
            </div>
            <Link href="/products/" className="text-xs text-[#93c5fd] hover:text-white inline-flex items-center gap-1">
              Explore All Products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((prod) => (
              <Link
                key={prod.slug}
                href={`/products/${prod.slug}/`}
                className="rounded-2xl bg-[#111318] p-6 border border-white/10 hover:border-white/25 transition-colors flex flex-col justify-between h-full group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono-tech uppercase text-neutral-400">Karvion Platform</span>
                    <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${statusBadgeClass(prod.status)}`}>
                      {prod.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1.5 group-hover:text-[#93c5fd] transition-colors">
                    {prod.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-4">{prod.tagline}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                  {prod.techStack.slice(0, 3).map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded bg-[#09090b] border border-white/10 text-[11px] text-neutral-300">
                      {t}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ENGINEERING BUILDS & CASE STUDIES */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
                Projects &amp; Case Studies
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                Reference architectures and production builds
              </h2>
            </div>
            <div className="flex gap-2.5">
              <Link href="/projects/" className="px-4 py-2 rounded-lg bg-[#111318] border border-white/15 text-xs text-white hover:border-white/30">
                All Projects ({projects.length})
              </Link>
              <Link href="/case-studies/" className="px-4 py-2 rounded-lg bg-[#111318] border border-white/10 text-xs text-neutral-300 hover:text-white">
                Case Studies
              </Link>
            </div>
          </div>

          {activeBuild && (
            <div className="rounded-2xl bg-[#151821] border border-white/12 p-6 sm:p-8">
              <div className="flex flex-wrap gap-2 pb-6 mb-6 border-b border-white/10">
                {featuredBuilds.map((b, idx) => (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => setSelectedBuildIdx(idx)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      idx === selectedBuildIdx
                        ? "bg-white text-black font-semibold"
                        : "bg-[#09090b] border border-white/10 text-neutral-300 hover:text-white"
                    }`}
                  >
                    {b.title}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono-tech uppercase text-[#93c5fd]">{activeBuild.category}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${statusBadgeClass(activeBuild.status)}`}>
                      {activeBuild.status}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white">{activeBuild.title}</h3>
                  <p className="text-sm text-neutral-300 leading-relaxed">{activeBuild.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeBuild.technologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded bg-[#09090b] border border-white/10 text-xs font-mono-tech text-neutral-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="pt-2">
                    <Link
                      href={`/projects/${activeBuild.slug}/`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors"
                    >
                      <span>View Architecture Spec</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-[#09090b] aspect-video">
                    <img
                      src={activeBuild.imageUrl}
                      alt={`${activeBuild.title} architecture diagram`}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {secondaryProjects.map((proj) => (
              <Link
                key={proj.slug}
                href={`/projects/${proj.slug}/`}
                className="rounded-2xl bg-[#111318] overflow-hidden border border-white/10 hover:border-white/25 transition-colors flex flex-col h-full group"
              >
                <div className="h-44 bg-[#09090b] relative overflow-hidden border-b border-white/10">
                  <img
                    src={proj.imageUrl}
                    alt={`${proj.title} architecture diagram`}
                    width={800}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${statusBadgeClass(proj.status)}`}>
                    {proj.status}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-[11px] font-mono-tech uppercase text-[#93c5fd] mb-1">{proj.category}</div>
                    <h3 className="text-base font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">{proj.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {proj.technologies.slice(0, 3).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-[#09090b] border border-white/10 text-[11px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. WHY KARVION & DELIVERY PROCESS */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd]">
              Why Work With Us
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Security and code quality built in from start to launch
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WHY_CHOOSE_POINTS.slice(0, 6).map((pt) => (
                <div key={pt.title} className="rounded-xl bg-[#111318] p-4 border border-white/10 h-full">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    {pt.title}
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{pt.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd]">
                Delivery Process
              </div>
              <Link href="/how-we-work/" className="text-xs text-[#93c5fd] hover:underline">
                Full 7-Step Lifecycle →
              </Link>
            </div>
            <div className="rounded-2xl bg-[#111318] p-6 border border-white/10 space-y-4">
              {DELIVERY_PROCESS_STEPS.slice(0, 4).map((st) => (
                <div key={st.step} className="flex items-start gap-3.5 border-b border-white/10 last:border-b-0 pb-3.5 last:pb-0">
                  <span className="font-mono-tech text-xs text-[#93c5fd] font-semibold shrink-0 pt-0.5">{st.step}</span>
                  <div>
                    <div className="text-sm font-semibold text-white">{st.title}</div>
                    <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {ENGAGEMENT_MODELS.slice(0, 3).map((m) => (
                <span key={m.name} className="px-3 py-1.5 rounded-lg bg-[#111318] text-xs text-neutral-300 border border-white/10">
                  {m.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Platform Facts & Client Feedback */}
        <div className="max-w-[1200px] mx-auto mt-10 pt-10 border-t border-white/10 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-xl bg-[#111318] p-5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">{divisions.length}</div>
              <div className="text-xs text-neutral-400 mt-1">Service Divisions</div>
            </div>
            <div className="rounded-xl bg-[#111318] p-5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">{projects.length}</div>
              <div className="text-xs text-neutral-400 mt-1">Reference Architectures</div>
            </div>
            <div className="rounded-xl bg-[#111318] p-5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">{products.length}</div>
              <div className="text-xs text-neutral-400 mt-1">Software Platforms</div>
            </div>
            <div className="rounded-xl bg-[#111318] p-5 border border-white/10">
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">4–12h</div>
              <div className="text-xs text-neutral-400 mt-1">Typical Enquiry Reply</div>
            </div>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.slice(0, 3).map((t) => (
                <div key={t.id} className="rounded-2xl bg-[#111318] p-6 border border-white/10 flex flex-col justify-between space-y-4">
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">&ldquo;{t.feedback}&rdquo;</p>
                  <div className="pt-3 border-t border-white/10">
                    <div className="text-xs font-semibold text-white">{t.clientName}</div>
                    <div className="text-xs text-[#93c5fd]">
                      {t.role} · {t.organization}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#111318] p-5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#93c5fd]">Verified Delivery Standards</div>
                <p className="text-xs sm:text-sm text-neutral-300">
                  Every project includes milestone sign-off, full source-code ownership, and handover documentation. Client names are published only with explicit written permission.
                </p>
              </div>
              <Link
                href="/case-studies/"
                className="px-4 py-2 rounded-lg bg-white/[0.05] border border-white/15 text-xs text-white hover:border-white/30 shrink-0"
              >
                View Case Studies →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 10. FREE UTILITIES & PROJECT SCOPING */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
                Utilities &amp; Planning
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Free developer tools and project planners
              </h2>
            </div>
            <Link href="/assistant/" className="text-xs text-[#93c5fd] hover:text-white inline-flex items-center gap-1">
              Open Help &amp; Scope Assistant <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Link href="/free-tools/" className="rounded-xl bg-[#111318] p-5 border border-white/10 hover:border-white/25 space-y-2 block h-full transition-colors">
              <Wrench className="w-4 h-4 text-[#93c5fd]" />
              <div className="text-sm font-semibold text-white">Free Dev Tools</div>
              <p className="text-xs text-neutral-400">Security headers, DNS, JWT, JSON &amp; CIDR</p>
            </Link>
            <Link href="/free-seo-tools/" className="rounded-xl bg-[#111318] p-5 border border-white/10 hover:border-white/25 space-y-2 block h-full transition-colors">
              <Search className="w-4 h-4 text-[#93c5fd]" />
              <div className="text-sm font-semibold text-white">Free SEO Tools</div>
              <p className="text-xs text-neutral-400">Meta/SERP, sitemap, robots &amp; JSON-LD</p>
            </Link>
            <Link href="/project-estimator/" className="rounded-xl bg-[#111318] p-5 border border-white/10 hover:border-white/25 space-y-2 block h-full transition-colors">
              <Calculator className="w-4 h-4 text-[#93c5fd]" />
              <div className="text-sm font-semibold text-white">Cost Estimator</div>
              <p className="text-xs text-neutral-400">Indicative scope &amp; budget ranges</p>
            </Link>
            <Link href="/project-planner/" className="rounded-xl bg-[#111318] p-5 border border-white/10 hover:border-white/25 space-y-2 block h-full transition-colors">
              <Compass className="w-4 h-4 text-[#93c5fd]" />
              <div className="text-sm font-semibold text-white">Project Planner</div>
              <p className="text-xs text-neutral-400">Build &amp; export a structured brief</p>
            </Link>
            <Link href="/security-center/" className="rounded-xl bg-[#111318] p-5 border border-white/10 hover:border-white/25 space-y-2 block h-full transition-colors">
              <Shield className="w-4 h-4 text-[#93c5fd]" />
              <div className="text-sm font-semibold text-white">Security Center</div>
              <p className="text-xs text-neutral-400">Hardening checklists &amp; RoE standards</p>
            </Link>
          </div>
        </div>
      </section>

      {/* 11. TECHNICAL ARTICLES & NEWSLETTER */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
                Guides &amp; Articles
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Latest engineering notes
              </h2>
            </div>
            <Link href="/blog/" className="text-xs text-[#93c5fd] hover:text-white inline-flex items-center gap-1">
              Browse Blog ({posts.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}/`}
                className="rounded-2xl bg-[#111318] overflow-hidden border border-white/10 hover:border-white/25 transition-colors flex flex-col justify-between group h-full"
              >
                <div>
                  {post.imageUrl ? (
                    <div className="h-40 bg-[#09090b] overflow-hidden border-b border-white/10">
                      <img
                        src={post.imageUrl}
                        alt={post.imageAlt || `${post.title} visual`}
                        width={800}
                        height={450}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="p-5 pb-3">
                    <div className="text-[11px] font-mono-tech uppercase text-[#93c5fd] mb-2">
                      {post.category} · {post.readingTime}
                    </div>
                    <h3 className="text-base font-semibold text-white group-hover:text-[#93c5fd] mb-2 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 mx-5 mb-2 border-t border-white/10 text-xs text-neutral-300 flex items-center justify-between">
                  <span>{post.contentType}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#93c5fd]" />
                </div>
              </Link>
            ))}
          </div>

          <NewsletterBox />
        </div>
      </section>

      {/* 12. COMPANY IDENTITY & FREQUENTLY ASKED QUESTIONS */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto space-y-8">
          <div className="rounded-2xl bg-[#111318] p-6 sm:p-8 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd]">
                Organization Information
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white">
                KARVION TECHNOLOGIES — India &amp; Global Engineering
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                <strong className="text-white font-medium">KARVION TECHNOLOGIES</strong> is an Information Technology and Digital Engineering company based in <strong className="text-white font-medium">India</strong>, founded by{" "}
                <Link href="/about/arjun-kahar/" className="text-[#93c5fd] hover:underline font-medium">
                  {FOUNDER_PROFILE.name} ({FOUNDER_PROFILE.role})
                </Link>
                . Operating globally via{" "}
                <span className="font-mono-tech text-neutral-200">https://www.karviontechnologies.in/</span>, we deliver AI development, custom software, web and mobile apps, REST APIs, cybersecurity, game development, and authorized reverse engineering.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <Link href="/company-profile/" className="p-3.5 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors">
                <div className="text-[11px] text-[#93c5fd]">Official Profile</div>
                <div className="text-white font-medium mt-0.5">Company Profile (India) →</div>
              </Link>
              <Link href="/about/arjun-kahar/" className="p-3.5 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors">
                <div className="text-[11px] text-[#93c5fd]">Founder &amp; CEO</div>
                <div className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.name} →</div>
              </Link>
              <Link href="/about/" className="p-3.5 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors">
                <div className="text-[11px] text-[#93c5fd]">Organization</div>
                <div className="text-white font-medium mt-0.5">About Karvion →</div>
              </Link>
              <Link href="/faq/" className="p-3.5 rounded-xl bg-[#09090b] border border-white/10 hover:border-white/25 transition-colors">
                <div className="text-[11px] text-[#93c5fd]">Questions</div>
                <div className="text-white font-medium mt-0.5">Full FAQ Hub →</div>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HOME_ENTITY_FAQS.map((item) => (
              <div key={item.question} className="rounded-xl bg-[#111318] p-5 border border-white/10 space-y-1.5 h-full">
                <h3 className="text-sm font-semibold text-white">{item.question}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. CLOSING CTA */}
      <section className="cv-auto relative w-full bg-[#09090b] text-white py-20 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-[820px] mx-auto text-center space-y-6">
          <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd]">
            Get Started
          </div>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-tight">
            Ready to discuss your next project?
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto leading-relaxed">
            Email us directly at{" "}
            <a href={`mailto:${officialEmail}`} className="text-[#93c5fd] hover:underline font-mono-tech">
              {officialEmail}
            </a>{" "}
            or share your project details using our scope form for an engineering review.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-black font-semibold text-sm hover:bg-neutral-200 transition-colors"
            >
              <span>Request a Quote</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/project-planner/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111318] border border-white/15 hover:border-white/30 text-sm font-medium text-white transition-colors"
            >
              Use Project Planner
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
