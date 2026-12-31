"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  Command,
  Compass,
  Copy,
  FileCode2,
  Globe,
  Layers,
  Linkedin,
  Mail,
  Menu,
  Search,
  Shield,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { CursorAura } from "@/components/CursorAura";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { PillNav } from "@/components/PillNav";
import { GlobalAiCopilot } from "@/components/GlobalAiCopilot";
import { SmartPopupRuntime } from "@/components/SmartPopupRuntime";
import type { SiteConfig } from "@/lib/types";

interface SearchHit {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

export function SiteShell({
  config,
  children,
}: {
  config: SiteConfig;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAdminDom, setIsAdminDom] = useState(false);

  useLayoutEffect(() => {
    const syncAdminFlag = () => {
      setIsAdminDom(Boolean(document.querySelector('[data-karvion-admin-root="1"]')));
    };
    syncAdminFlag();
    const observer = new MutationObserver(syncAdminFlag);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  const isAdminSurface = Boolean(pathname?.startsWith("/kv-console-94x7")) || isAdminDom;

  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    mass: 0.6,
    restDelta: 0.001,
  });
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [termOpen, setTermOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<string | null>("__pending__");
  const [openFooterGroup, setOpenFooterGroup] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as HTMLElement | null)?.closest(".liquid-glass") as HTMLElement | null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setTermOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("karvion_cookie_consent");
      setCookieChoice(saved);
    } catch {
      setCookieChoice("essential");
    }
  }, []);

  useEffect(() => {
    if (isAdminSurface) return;
    if (cookieChoice === "essential" || cookieChoice === "__pending__") return;
    const timer = window.setTimeout(() => {
      const device = window.innerWidth < 768 ? "Mobile" : window.innerWidth < 1024 ? "Tablet" : "Desktop";
      fetch("/api/analytics/event/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: "PAGE_VIEW",
          path: pathname || "/",
          referrer: document.referrer || "",
          deviceCategory: device,
        }),
      }).catch(() => {});
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [pathname, cookieChoice, isAdminSurface]);

  if (config.maintenanceMode && !isAdminSurface) {
    return (
      <div className="min-h-screen bg-[#06080d] text-white flex items-center justify-center px-6">
        <div className="liquid-glass-strong rounded-2xl p-8 sm:p-10 border border-white/15 max-w-lg text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#89AACC]">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-[11px] font-medium uppercase tracking-widest text-[#89AACC]">
            Scheduled Maintenance
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">{config.companyName}</h1>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Our public web platform is undergoing scheduled maintenance and security updates. Active clients and
            urgent enquiries can reach our engineering team directly at{" "}
            <a href={`mailto:${config.officialEmail}`} className="text-[#89AACC] hover:underline">
              {config.officialEmail}
            </a>
            .
          </p>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: "Services", href: "/services/" },
    { label: "VPS & Cloud", href: "/vps-cloud/" },
    { label: "Solutions", href: "/solutions/" },
    { label: "Products", href: "/products/" },
    { label: "Projects", href: "/projects/" },
    { label: "Blog", href: "/blog/" },
    { label: "About", href: "/about/" },
  ];

  const handleCookie = (choice: "all" | "essential") => {
    localStorage.setItem("karvion_cookie_consent", choice);
    setCookieChoice(choice);
    window.dispatchEvent(new Event("karvion:cookie-consent"));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-[#06080d] text-white font-body selection:bg-sky-400/30 selection:text-white relative min-h-screen flex flex-col overflow-x-clip">
        {!isAdminSurface ? (
          <>
            <CursorAura />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:text-xs focus:font-semibold"
            >
              Skip to main content
            </a>

            {/* Spring-Smoothed Scroll Progress Bar (GPU scaleX) */}
            <div className="fixed top-0 left-0 right-0 z-[75] h-[2px] pointer-events-none bg-transparent" aria-hidden="true">
              <motion.div
                className="h-full w-full origin-left accent-gradient"
                style={{
                  scaleX: smoothScrollProgress,
                  boxShadow: "0 0 14px rgba(96, 165, 250, 0.78)",
                }}
              />
            </div>

            {/* Floating Obsidian Pill Header Powered by GSAP PillNav */}
            <header className="fixed top-0 left-0 right-0 z-[60] px-4 md:px-8 pt-3.5 md:pt-4 pointer-events-none">
          <div className="lg:hidden pointer-events-none absolute inset-x-0 top-0 h-[72px] -z-10 bg-gradient-to-b from-[#06080d]/95 via-[#06080d]/72 to-transparent backdrop-blur-md" aria-hidden="true" />
          {config.announcementText ? (
            <div className="pointer-events-auto max-w-[1320px] mx-auto mb-2 bg-[#0b101b]/95 backdrop-blur-xl border border-white/10 rounded-full text-center py-1.5 px-4 text-[11px] text-slate-300">
              <Link href={config.announcementHref || "/contact/"} className="hover:text-[#89AACC] transition-colors">
                {config.announcementText}
              </Link>
            </div>
          ) : null}
          <PillNav
            logo={
              <span className="w-8 h-8 rounded-full border border-white/15 bg-[#06080d] flex items-center justify-center overflow-hidden">
                <img
                  src="/images/karvion-logo-xs.webp"
                  alt="KARVION TECHNOLOGIES official company logo"
                  width={32}
                  height={32}
                  decoding="async"
                  className="w-full h-full rounded-full object-cover pointer-events-none"
                />
              </span>
            }
            logoHref="/"
            logoLabel="KARVION"
            items={navItems}
            activeHref={pathname || "/"}
            baseColor={scrolled ? "rgba(11, 16, 27, 0.94)" : "rgba(11, 16, 27, 0.78)"}
            pillColor="transparent"
            pillTextColor="#94a3b8"
            hoverCircleColor="rgba(125, 211, 252, 0.14)"
            hoveredPillTextColor="#ffffff"
            rightSlot={
              <>
                <button
                  type="button"
                  onClick={() => setCmdOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-300 hover:text-white bg-[#0b101b]/90 backdrop-blur-xl border border-white/15 hover:border-sky-400/45 transition-colors cursor-pointer"
                  aria-label="Global Search (Ctrl+K)"
                  title="Search site (Ctrl+K)"
                >
                  <Search className="w-3.5 h-3.5 text-sky-300" />
                  <span className="hidden 2xl:inline">Search</span>
                  <kbd className="text-[10px] font-mono-tech text-slate-400 hidden 2xl:inline">Ctrl+K</kbd>
                </button>

                {config.socialLinks.linkedin ? (
                  <a
                    href={config.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="hidden xl:inline-flex items-center justify-center w-8 h-8 rounded-full text-slate-300 hover:text-white bg-[#0b101b]/90 backdrop-blur-xl border border-white/15 hover:border-sky-400/45 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                ) : null}

                <div className="relative group shrink-0">
                  <Link
                    href="/contact/"
                    className="interactive-press relative inline-flex items-center gap-1.5 text-xs font-semibold rounded-full px-3.5 py-1.5 bg-white text-slate-950 hover:bg-[#0d1320] hover:text-white border border-white/20 hover:border-sky-400/50 transition-colors"
                  >
                    <span>Request Quote</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileOpen((v) => !v)}
                  className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 border border-white/25 text-white hover:bg-white/20 cursor-pointer transition-colors shrink-0"
                  aria-label="Toggle Mobile Menu"
                  aria-expanded={mobileOpen}
                >
                  {mobileOpen ? <X className="w-4 h-4 stroke-[2.25]" /> : <Menu className="w-4 h-4 stroke-[2.25]" />}
                </button>
              </>
            }
          />

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <>
                <motion.button
                  type="button"
                  aria-label="Close mobile menu backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => setMobileOpen(false)}
                  className="pointer-events-auto fixed inset-0 z-10 bg-black/60 backdrop-blur-sm lg:hidden cursor-default"
                />
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto relative z-20 mt-3 max-w-md mx-auto max-h-[calc(100dvh-96px)] overflow-y-auto bg-[#090d16]/[0.98] backdrop-blur-2xl border border-white/15 rounded-2xl p-5 shadow-2xl flex flex-col gap-3 lg:hidden"
                >
                  {[
                    { heading: "Core", links: navItems },
                    {
                      heading: "Tools & Hubs",
                      links: [
                        { label: "Free Tools", href: "/free-tools/" },
                        { label: "Pricing & Engagement", href: "/pricing/" },
                        { label: "Support Center", href: "/support/" },
                        { label: "FAQ", href: "/faq/" },
                      ],
                    },
                    {
                      heading: "Company",
                      links: [
                        { label: "Company Profile", href: "/company-profile/" },
                        { label: "Founder & CEO", href: "/about/arjun-kahar/" },
                        { label: "Case Studies", href: "/case-studies/" },
                      ],
                    },
                  ].map((group, gIdx) => (
                    <div
                      key={group.heading}
                      className={gIdx > 0 ? "pt-2.5 border-t border-white/[0.08] space-y-1" : "space-y-1"}
                    >
                      <div className="px-3 pb-1 text-[10px] font-mono-tech uppercase tracking-[0.18em] text-sky-300/80">
                        {group.heading}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {group.links.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`text-sm font-medium py-2 px-3 rounded-xl transition-colors ${
                              pathname === item.href
                                ? "bg-white/12 text-white border border-sky-400/25"
                                : "text-slate-300 hover:text-white hover:bg-white/[0.05] border border-transparent"
                            }`}
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setCmdOpen(true);
                    }}
                    className="interactive-press flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-neutral-200 flex items-center justify-center gap-1.5"
                  >
                    <Search className="w-3.5 h-3.5 text-[#89AACC]" />
                    Search
                  </button>
                  <Link
                    href="/contact/"
                    onClick={() => setMobileOpen(false)}
                    className="interactive-press flex-1 py-2.5 rounded-xl accent-gradient text-black font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    Start a Project
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
              </>
            )}
          </AnimatePresence>
        </header>
          </>
        ) : null}

        {isAdminSurface ? (
          <div id="main-content" className="flex-1">
            {children}
          </div>
        ) : (
          <main id="main-content" className="flex-1">
            {children}
          </main>
        )}

        {/* Enterprise Footer */}
        {!isAdminSurface ? (
          <>
        <footer className="relative w-full bg-[#06080d] text-white border-t border-white/[0.08] pt-12 pb-28 sm:pb-24 overflow-hidden">
          <div className="laser-divider absolute top-0 inset-x-0 z-10 pointer-events-none" aria-hidden="true" />
          <AmbientBackdrop variant="subtle" />
          <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-gradient-to-b from-white/[0.04] to-white/[0.015] border border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 overflow-hidden"
            >
              {[
                {
                  icon: Building2,
                  label: "KARVION TECHNOLOGIES · India",
                  highlight: true,
                },
                {
                  icon: Globe,
                  label: "Global Software & Cloud Delivery",
                  highlight: false,
                },
                {
                  icon: ShieldCheck,
                  label: "Written RoE Security Governance",
                  highlight: false,
                },
                {
                  icon: FileCode2,
                  label: "Full Source & IP Handover",
                  highlight: false,
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                const borderClasses =
                  idx === 0
                    ? "border-b sm:border-r xl:border-b-0 border-white/[0.08]"
                    : idx === 1
                    ? "border-b xl:border-b-0 xl:border-r border-white/[0.08]"
                    : idx === 2
                    ? "border-b sm:border-b-0 sm:border-r border-white/[0.08]"
                    : "";
                return (
                  <div
                    key={item.label}
                    className={`flex items-center justify-center gap-2 px-3 py-3.5 text-[11.5px] sm:text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/[0.025] ${borderClasses} ${
                      item.highlight ? "text-slate-100" : "text-slate-300/90"
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        item.highlight ? "text-sky-300" : "text-[#89AACC]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </motion.div>
          </div>

          <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              <div className="sm:col-span-2 md:col-span-4 lg:col-span-4 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full border border-white/15 bg-[#06080d] flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src="/images/karvion-logo-sm.webp"
                      alt="KARVION TECHNOLOGIES official company logo"
                      width={40}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </span>
                  <div>
                    <span className="block text-sm font-semibold tracking-wider text-white">
                      KARVION TECHNOLOGIES
                    </span>
                    <span className="block text-[11px] font-medium uppercase tracking-widest text-[#89AACC]">
                      Software · AI · Security · Cloud
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed max-w-sm">
                  Custom software, applied AI, REST APIs, managed Linux infrastructure, and authorized cybersecurity—delivered worldwide from India via{" "}
                  <Link href="/company-profile/" className="text-[#89AACC] hover:underline">
                    karviontechnologies.in
                  </Link>
                  .
                </p>
                <a
                  href={`mailto:${config.officialEmail}`}
                  className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#89AACC] hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {config.officialEmail}
                </a>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    className="interactive-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full liquid-glass border border-white/10 hover:border-sky-400/45 text-[11px] font-medium text-slate-200 hover:text-white cursor-pointer transition-colors"
                  >
                    <Command className="w-3 h-3 text-sky-300 shrink-0" />
                    <span>Search (Ctrl+K)</span>
                  </button>
                  <Link
                    href="/assistant/"
                    className="interactive-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full liquid-glass border border-white/10 hover:border-sky-400/45 text-[11px] font-medium text-slate-200 hover:text-white transition-colors"
                  >
                    <Compass className="w-3 h-3 text-sky-300 shrink-0" />
                    <span>Ask Assistant</span>
                  </Link>
                </div>
              </div>

              <div className="md:col-span-4 lg:col-span-8 grid grid-cols-1 md:grid-cols-4 gap-0 md:gap-8 divide-y divide-white/[0.08] md:divide-y-0 border-t border-white/[0.08] md:border-t-0 pt-2 md:pt-0">
                {[
                  {
                    id: "company",
                    title: "Company",
                    links: [
                      { label: "About Us", href: "/about/" },
                      { label: "Company Profile", href: "/company-profile/" },
                      { label: "Founder & CEO", href: "/about/arjun-kahar/" },
                      { label: "Mission & Vision", href: "/mission-vision/" },
                      { label: "Why Choose Us", href: "/why-choose-us/" },
                      { label: "Trust Center", href: "/trust-center/" },
                      { label: "How We Work", href: "/how-we-work/" },
                      { label: "Industries", href: "/industries/" },
                      { label: "Technologies", href: "/technologies/" },
                      { label: "Our Projects", href: "/projects/" },
                      { label: "Case Studies", href: "/case-studies/" },
                      { label: "Careers", href: "/careers/" },
                      { label: "Partnerships", href: "/partnerships/" },
                      { label: "Contact Us", href: "/contact/" },
                    ],
                  },
                  {
                    id: "services",
                    title: "Services",
                    links: [
                      { label: "All 14 Divisions", href: "/services/" },
                      { label: "Cybersecurity", href: "/services/cybersecurity/" },
                      { label: "Penetration Testing", href: "/services/penetration-testing/" },
                      { label: "Software Development", href: "/services/software-development/" },
                      { label: "Web Development", href: "/services/web-development/" },
                      { label: "Mobile Apps", href: "/services/mobile-app-development/" },
                      { label: "AI Engineering", href: "/services/ai-development/" },
                      { label: "API Development", href: "/services/api-development/" },
                      { label: "Database Engineering", href: "/services/database-development/" },
                      { label: "Game Development", href: "/services/game-development/" },
                      { label: "Game Backends & APIs", href: "/services/game-backend-development/" },
                      { label: "Reverse Engineering", href: "/services/reverse-engineering/" },
                      { label: "VPS Management", href: "/services/vps-management/" },
                      { label: "VPS & Cloud Hub", href: "/vps-cloud/" },
                    ],
                  },
                  {
                    id: "tools",
                    title: "Tools & Hubs",
                    links: [
                      { label: "Free Dev Tools", href: "/free-tools/" },
                      { label: "Free SEO Tools", href: "/free-seo-tools/" },
                      { label: "Project Planner", href: "/project-planner/" },
                      { label: "Cost Estimator", href: "/project-estimator/" },
                      { label: "Pricing & Models", href: "/pricing/" },
                      { label: "Consultation", href: "/consultation/" },
                      { label: "Company Assistant", href: "/assistant/" },
                      { label: "Track Enquiry", href: "/track-enquiry/" },
                      { label: "Support Center", href: "/support/" },
                      { label: "Security Center", href: "/security-center/" },
                    ],
                  },
                  {
                    id: "legal",
                    title: "Docs & Legal",
                    links: [
                      { label: "Blog & Insights", href: "/blog/" },
                      { label: "Technical Guides", href: "/guides/" },
                      { label: "Research Insights", href: "/insights/" },
                      { label: "Documentation", href: "/docs/" },
                      { label: "Knowledge Base", href: "/knowledge-base/" },
                      { label: "Code Templates", href: "/resources/" },
                      { label: "Glossary", href: "/glossary/" },
                      { label: "FAQs", href: "/faq/" },
                      { label: "Privacy Policy", href: "/privacy-policy/" },
                      { label: "Terms & Conditions", href: "/terms/" },
                      { label: "Cookie Policy", href: "/cookie-policy/" },
                      { label: "Refund Policy", href: "/refund-policy/" },
                      { label: "Service Agreement", href: "/service-agreement/" },
                    ],
                  },
                ].map((group) => {
                  const isOpen = openFooterGroup === group.id;
                  return (
                    <div key={group.id} className="min-w-0">
                      {/* Mobile accordion toggle */}
                      <button
                        type="button"
                        onClick={() => setOpenFooterGroup(isOpen ? null : group.id)}
                        aria-expanded={isOpen}
                        className="md:hidden w-full flex items-center justify-between py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-200 cursor-pointer"
                      >
                        <span>{group.title}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-sky-300 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {/* Desktop heading */}
                      <h3 className="hidden md:block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-4">
                        {group.title}
                      </h3>
                      {/* Mobile collapsible list */}
                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="md:hidden overflow-hidden space-y-2 pb-4 text-xs text-slate-300"
                          >
                            {group.links.map((l) => (
                              <li key={l.href}>
                                <Link href={l.href} className="footer-col-link py-0.5">
                                  {l.label}
                                </Link>
                              </li>
                            ))}
                          </motion.ul>
                        ) : null}
                      </AnimatePresence>
                      {/* Desktop expanded list */}
                      <ul className="hidden md:block space-y-2.5 text-xs text-neutral-400">
                        {group.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} className="footer-col-link">
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-400"
            >
              <p
                suppressHydrationWarning
                className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-center sm:text-left"
              >
                <span className="whitespace-nowrap text-slate-300">
                  © {new Date().getFullYear()} KARVION TECHNOLOGIES · India
                </span>
                <span className="hidden sm:inline text-white/20" aria-hidden="true">|</span>
                <Link
                  href="/company-profile/"
                  className="whitespace-nowrap text-slate-400 hover:text-sky-300 nav-underline transition-colors"
                >
                  karviontechnologies.in
                </Link>
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
                <Link
                  href="/about/arjun-kahar/"
                  className="whitespace-nowrap text-slate-300 hover:text-sky-300 nav-underline transition-colors"
                >
                  Founder &amp; CEO: Arjun Kahar
                </Link>
                {config.socialLinks.linkedin ? (
                  <a
                    href={config.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="interactive-press inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-sky-400/45 text-slate-200 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Linkedin className="w-3 h-3 text-sky-300 shrink-0" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                ) : null}
              </div>
            </motion.div>

            {/* Kinetic Monumental Brand Wordmark (pure text — no background aura) */}
            <div
              aria-hidden="true"
              className="footer-wordmark-wrap relative mt-10 sm:mt-12 pt-4 pb-2 select-none text-center overflow-hidden"
            >
              <div
                style={{ perspective: "900px" }}
                className="flex items-center justify-center font-tech font-bold uppercase text-[clamp(2.5rem,11.2vw,8.6rem)] leading-[1.02] py-2 cursor-default"
              >
                {"KARVION".split("").map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    initial={{ opacity: 0, y: 24, rotateX: -38 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.055,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ animationDelay: `${idx * -0.55}s` }}
                    className="footer-wordmark-letter px-[0.06em] sm:px-[0.09em]"
                  >
                    {char}
                  </motion.span>
                ))}
              </div>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="mt-2.5 flex items-center justify-center gap-3"
              >
                <motion.span
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.5, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="h-px w-8 sm:w-16 bg-gradient-to-r from-transparent to-sky-400/55 origin-right"
                />
                <span className="text-[9.5px] sm:text-[11px] font-tech font-medium uppercase tracking-[0.28em] text-sky-200/85 whitespace-nowrap">
                  Software · AI · Security · Cloud
                </span>
                <motion.span
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.5, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="h-px w-8 sm:w-16 bg-gradient-to-l from-transparent to-sky-400/55 origin-left"
                />
              </motion.div>
            </div>
          </div>
        </footer>

        {/* Scroll-to-Top Floating Button (stacked cleanly above AI Concierge) */}
        <AnimatePresence>
          {scrolled && !mobileOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.18 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              className={`fixed ${
                cookieChoice === null
                  ? "bottom-[calc(env(safe-area-inset-bottom)+10.75rem)] sm:bottom-5"
                  : "bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] sm:bottom-5"
              } right-4 sm:right-[12rem] z-40 w-10 h-10 rounded-full liquid-glass-strong border border-sky-400/25 flex items-center justify-center text-sky-300 hover:text-white hover:border-sky-400/55 cursor-pointer shadow-xl`}
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Compact Cookie Preferences Banner (hidden while mobile drawer is open) */}
        <AnimatePresence>
          {cookieChoice === null && !mobileOpen && (
            <motion.div
              role="region"
              aria-label="Cookie Preferences"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[440px] z-[55] liquid-glass-strong rounded-2xl p-3 sm:p-3.5 border border-white/15 shadow-2xl flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5"
            >
              <p className="text-[11.5px] text-slate-300 leading-snug flex-1">
                We use essential security cookies, optional analytics &amp; AdSense.{" "}
                <Link href="/cookie-policy/" className="text-sky-300 hover:underline whitespace-nowrap">
                  Cookie Policy
                </Link>
              </p>
              <div className="flex gap-2 justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => handleCookie("essential")}
                  className="interactive-press px-3 py-1.5 rounded-full border border-white/15 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  Essential
                </button>
                <button
                  type="button"
                  onClick={() => handleCookie("all")}
                  className="interactive-press px-3.5 py-1.5 rounded-full accent-gradient text-slate-950 font-semibold text-[11px] cursor-pointer whitespace-nowrap"
                >
                  Accept All
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Search / Command Palette Modal */}
        <CommandPaletteModal
          open={cmdOpen}
          officialEmail={config.officialEmail}
          onClose={() => setCmdOpen(false)}
          onOpenTerminal={() => setTermOpen(true)}
          onNavigate={(href) => {
            setCmdOpen(false);
            router.push(href);
          }}
        />

        {/* Interactive KARVION_OS Capability Terminal */}
        <KarvionTerminalModal
          open={termOpen}
          onClose={() => setTermOpen(false)}
          officialEmail={config.officialEmail}
          onNavigate={(href) => {
            setTermOpen(false);
            router.push(href);
          }}
        />

        {/* Karvion Smart Popup Studio Runtime & Global AI Concierge */}
        <SmartPopupRuntime />
        <GlobalAiCopilot />
          </>
        ) : null}
      </div>
    </MotionConfig>
  );
}

function CommandPaletteModal({
  open,
  officialEmail,
  onClose,
  onOpenTerminal,
  onNavigate,
}: {
  open: boolean;
  officialEmail: string;
  onClose: () => void;
  onOpenTerminal: () => void;
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<{ text: string; links: Array<{ label: string; href: string }> } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHits([]);
    setActiveIdx(0);
    setEmailCopied(false);
    setAiAnswer(null);
    setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  const askInlineAi = async () => {
    const cleanQ = query.replace(/^>\s*/, "").trim();
    if (cleanQ.length < 2 || aiBusy) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleanQ, pagePath: "/" }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok && json.data?.answer) {
        setAiAnswer({ text: json.data.answer, links: json.data.links || [] });
      }
    } finally {
      setAiBusy(false);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.startsWith(">") || trimmed.length < 2) {
      setHits([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/search/?q=${encodeURIComponent(trimmed)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.ok && Array.isArray(d.data)) setHits(d.data);
        })
        .catch(() => {});
    }, 180);
    return () => clearTimeout(timer);
  }, [query, open]);

  type CommandItem = SearchHit & { actionId?: "terminal" | "copy-email" };

  const commandActions: CommandItem[] = [
    { type: "Command", title: "Start a Project / Request Quote", subtitle: "Open the structured scoping & quote form", href: "/contact/" },
    { type: "Command", title: "Estimate Project Cost", subtitle: "Calculate an indicative budget & timeline range", href: "/project-estimator/" },
    { type: "Command", title: "Run Security Header & TLS Check", subtitle: "Inspect HTTP headers & TLS config live", href: "/free-tools/?tool=security-headers" },
    { type: "Command", title: "Open KARVION_OS CLI", subtitle: "Launch the interactive terminal explorer", href: "#terminal", actionId: "terminal" },
    { type: "Command", title: emailCopied ? `Copied ${officialEmail}` : `Copy ${officialEmail}`, subtitle: "Copy official engineering inbox to clipboard", href: "#copy-email", actionId: "copy-email" },
    { type: "Command", title: "Ask Karvion Assistant", subtitle: "Dedicated company AI support & doc search", href: "/assistant/" },
  ];

  const quickLinks: CommandItem[] = [
    { type: "Page", title: "All 14 Service Divisions", subtitle: "/services/", href: "/services/" },
    { type: "Page", title: "VPS & Cloud Operations Hub", subtitle: "/vps-cloud/", href: "/vps-cloud/" },
    { type: "Page", title: "Solutions for Every Need", subtitle: "/solutions/", href: "/solutions/" },
    { type: "Page", title: "Proprietary Products", subtitle: "/products/", href: "/products/" },
    { type: "Page", title: "Cybersecurity & Pentesting", subtitle: "/services/cybersecurity/", href: "/services/cybersecurity/" },
    { type: "Page", title: "AI & LLM Engineering", subtitle: "/services/ai-development/", href: "/services/ai-development/" },
    { type: "Page", title: "Free Dev & Security Tools", subtitle: "/free-tools/", href: "/free-tools/" },
    { type: "Tool", title: "JWT Token Decoder (Local)", subtitle: "/free-tools/?tool=jwt", href: "/free-tools/?tool=jwt" },
    { type: "Tool", title: "IP Subnet / CIDR Calculator", subtitle: "/free-tools/?tool=subnet", href: "/free-tools/?tool=subnet" },
    { type: "Tool", title: "SEO Meta & SERP Preview", subtitle: "/free-seo-tools/?tool=meta", href: "/free-seo-tools/?tool=meta" },
    { type: "Tool", title: "JSON-LD Schema Generator", subtitle: "/free-seo-tools/?tool=schema", href: "/free-seo-tools/?tool=schema" },
  ];

  const rawTrimmed = query.trim();
  const isCommandMode = rawTrimmed.startsWith(">");
  const filterTerm = (isCommandMode ? rawTrimmed.slice(1) : rawTrimmed).trim().toLowerCase();

  const matchingCommands = isCommandMode
    ? commandActions.filter(
        (c) =>
          !filterTerm ||
          c.title.toLowerCase().includes(filterTerm) ||
          c.subtitle.toLowerCase().includes(filterTerm)
      )
    : filterTerm.length >= 2
    ? commandActions.filter(
        (c) => c.title.toLowerCase().includes(filterTerm) || c.subtitle.toLowerCase().includes(filterTerm)
      )
    : [];

  const matchingTools: CommandItem[] =
    !isCommandMode && filterTerm.length >= 2
      ? quickLinks.filter(
          (item) =>
            item.type === "Tool" &&
            (item.title.toLowerCase().includes(filterTerm) || item.subtitle.toLowerCase().includes(filterTerm))
        )
      : [];

  const items: CommandItem[] = isCommandMode
    ? matchingCommands
    : filterTerm.length >= 2
    ? [...matchingCommands, ...matchingTools, ...hits]
    : [...commandActions.slice(0, 4), ...quickLinks.slice(0, 4)];

  const safeIdx = items.length > 0 ? Math.min(activeIdx, items.length - 1) : 0;

  const executeItem = (item: CommandItem) => {
    if (item.actionId === "terminal") {
      onClose();
      onOpenTerminal();
      return;
    }
    if (item.actionId === "copy-email") {
      navigator.clipboard?.writeText(officialEmail).catch(() => {});
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1800);
      return;
    }
    onNavigate(item.href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cmd-palette-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-start justify-center pt-16 sm:pt-20 px-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-strong w-full max-w-xl rounded-2xl border border-white/20 shadow-2xl overflow-hidden text-white"
          >
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/10">
              <Search className="w-4 h-4 text-[#89AACC] shrink-0" />
              <h2 id="cmd-palette-title" className="sr-only">
                Global Search and Command Palette
              </h2>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    if (items.length > 0) setActiveIdx((i) => (i + 1) % items.length);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    if (items.length > 0) setActiveIdx((i) => (i - 1 + items.length) % items.length);
                  } else if (e.key === "Enter" && items.length > 0) {
                    e.preventDefault();
                    executeItem(items[safeIdx]);
                  }
                }}
                placeholder="Search pages or type > for quick commands..."
                className="flex-1 bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#89AACC]/60 rounded px-1 text-sm text-white placeholder-neutral-400"
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("> ");
                    inputRef.current?.focus();
                  }}
                  className="hidden sm:inline-flex px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono-tech text-neutral-400 hover:text-white cursor-pointer"
                >
                  &gt; Commands
                </button>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 cursor-pointer"
                aria-label="Close command palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {!isCommandMode && rawTrimmed.length >= 3 ? (
                <div className="px-1.5 pt-1 pb-1.5">
                  {aiAnswer ? (
                    <div className="rounded-xl bg-[#0b101b]/95 border border-sky-400/35 p-3.5 text-xs space-y-2">
                      <div className="font-medium text-[11px] uppercase tracking-wider text-[#89AACC] flex items-center gap-1.5">
                        <Compass className="w-3 h-3" /> Assistant Summary
                      </div>
                      <p className="text-neutral-200 leading-relaxed">{aiAnswer.text}</p>
                      {aiAnswer.links.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {aiAnswer.links.map((l) => (
                            <button
                              key={l.href + l.label}
                              type="button"
                              onClick={() => onNavigate(l.href)}
                              className="px-2.5 py-1 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/35 text-[11px] text-[#a8c6e5] hover:text-white cursor-pointer"
                            >
                              {l.label} &rarr;
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={aiBusy}
                      onClick={() => void askInlineAi()}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#4E85BF]/15 border border-[#89AACC]/30 hover:border-[#89AACC] text-xs text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 text-[#89AACC]" />
                        {aiBusy ? "Checking documentation..." : `Ask Karvion Assistant: "${rawTrimmed}"`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                    </button>
                  )}
                </div>
              ) : null}

              {items.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400">
                  No matching commands or pages found. Try &ldquo;cybersecurity&rdquo;, &ldquo;vps&rdquo;, or type &ldquo;&gt;&rdquo;.
                </div>
              ) : (
                items.map((item, idx) => {
                  const isHighlighted = idx === safeIdx;
                  return (
                    <button
                      key={`${item.href}-${item.title}-${idx}`}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => executeItem(item)}
                      className="relative isolate w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-transparent text-left cursor-pointer"
                    >
                      {isHighlighted ? (
                        <motion.span
                          layoutId="cmdPaletteActiveRow"
                          transition={{ type: "spring", stiffness: 520, damping: 36 }}
                          className="absolute inset-0 rounded-xl bg-white/[0.08] border border-sky-400/40 z-0"
                        />
                      ) : null}
                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#89AACC] shrink-0">
                          {item.actionId === "terminal" ? (
                            <Terminal className="w-4 h-4" />
                          ) : item.actionId === "copy-email" ? (
                            emailCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />
                          ) : item.type === "Service" ? (
                            <Shield className="w-4 h-4" />
                          ) : item.type === "Command" ? (
                            <Command className="w-4 h-4" />
                          ) : (
                            <Layers className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-medium text-white truncate">{item.title}</div>
                          <div className="text-[11px] text-neutral-400 truncate">
                            <span className="text-[#89AACC]">{item.type}</span> · {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="relative z-10 inline-flex items-center gap-1.5 text-[10px] font-mono-tech text-neutral-400 shrink-0">
                        {isHighlighted ? <span className="hidden sm:inline text-[#89AACC]">↵</span> : null}
                        <ArrowRight className={`w-3.5 h-3.5 ${isHighlighted ? "text-white" : "text-neutral-400"}`} />
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-white/10 bg-black/40 flex items-center justify-between gap-3 text-[11px] text-neutral-400">
              <span className="hidden sm:inline">↑↓ Navigate · ↵ Open · Type &gt; for commands · Esc Close</span>
              <span className="sm:hidden">Tap any result to open</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTerminal();
                }}
                className="text-[#89AACC] font-medium hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                Open KARVION_OS CLI
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function KarvionTerminalModal({
  open,
  onClose,
  officialEmail,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  officialEmail: string;
  onNavigate: (href: string) => void;
}) {
  const initialLines = [
    { type: "system", text: "KARVION_OS Capability Explorer v2.0" },
    { type: "system", text: 'Type "help" for available commands.' },
  ];
  const [lines, setLines] = useState(initialLines);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  const runCmd = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const next = [...lines, { type: "input", text: raw }];
    if (cmd === "clear") {
      setLines(initialLines);
      return;
    }
    const responses: Record<string, string[]> = {
      help: [
        "Available commands:",
        "  services        - List 14 engineering & security divisions",
        "  vps             - View VPS management, patching & security checks",
        "  products        - List proprietary Karvion products & statuses",
        "  security-scope  - Authorized testing & reverse engineering rules",
        "  stack           - Primary technology capabilities",
        "  contact         - Official contact & enquiry channel",
        "  quote           - Jump directly to Project Quotation page",
        "  clear           - Reset terminal",
      ],
      services: [
        "14 Divisions Active:",
        "  [01] Cybersecurity & Authorized Pentesting  [08] Reverse Engineering (Authorized)",
        "  [02] Software & SaaS Engineering            [09] Network Engineering",
        "  [03] Web Development & SEO                  [10] Cloud & DevOps (VPS/Docker/Nginx)",
        "  [04] Mobile Apps (Android / iOS)            [11] Automation & Bots",
        "  [05] AI & Machine Learning (RAG / Agents)   [12] UI/UX Engineering",
        "  [06] API Development & Gateways             [13] Database Engineering",
        "  [07] Game Development & Backends            [14] Technical Consulting",
      ],
      vps: [
        "VPS & Server Security Operations:",
        "  - Ubuntu/Debian provisioning, UFW/nftables, SSH key hardening",
        "  - Unattended CVE security upgrades & Docker image rollouts",
        "  - Scheduled port/TLS/header auditing + Restic off-site backups",
      ],
      products: [
        "Proprietary Product Roadmap:",
        "  - Karvion API Manager           [In Development]",
        "  - Karvion Developer Tools       [Beta]",
        "  - Karvion AI Studio             [In Development]",
        "  - Karvion Security Intelligence [Coming Soon]",
        "  - Karvion Network Intelligence  [Coming Soon]",
      ],
      "security-scope": [
        "Authorization Policy:",
        "  All penetration testing and reverse engineering work requires",
        "  signed written authorization, defined scope, and lawful intent.",
      ],
      stack: [
        "Core Engineering Stack:",
        "  Frontend : Next.js, React, TypeScript, Tailwind CSS",
        "  Backend  : Node.js, Python FastAPI, Go, REST / WebSockets",
        "  Data     : PostgreSQL, MongoDB, Redis, pgvector",
        "  Cloud    : Ubuntu Linux, Docker, Nginx, Cloudflare, GitHub Actions",
      ],
      contact: [
        `  Email   : ${officialEmail}`,
        "  Website : https://www.karviontechnologies.in/contact/",
        "  Support : https://www.karviontechnologies.in/support/",
      ],
    };

    if (cmd === "quote") {
      onNavigate("/contact/");
      return;
    }
    if (responses[cmd]) {
      responses[cmd].forEach((t) => next.push({ type: "output", text: t }));
    } else if (cmd) {
      next.push({ type: "error", text: `Unknown command: "${cmd}". Type "help".` });
    }
    setLines(next);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="karvion-terminal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-strong w-full max-w-3xl rounded-2xl text-white shadow-2xl border border-white/20 overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black/40">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <h2 id="karvion-terminal-title" className="ml-2 font-mono-tech text-xs text-neutral-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-[#89AACC]" />
                  karvion@enterprise:~
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Close terminal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={scrollRef}
              onClick={() => inputRef.current?.focus()}
              className="p-5 h-80 overflow-y-auto font-mono-tech text-xs sm:text-sm bg-black/45 space-y-1 cursor-text"
            >
              {lines.map((l, idx) => (
                <div
                  key={idx}
                  className={
                    l.type === "system"
                      ? "text-[#89AACC]"
                      : l.type === "error"
                        ? "text-red-400"
                        : l.type === "input"
                          ? "text-white"
                          : "text-neutral-300 whitespace-pre-wrap"
                  }
                >
                  {l.type === "input" ? (
                    <>
                      <span className="text-emerald-400">guest@karvion</span>
                      <span className="text-neutral-400">:~$ </span>
                      {l.text}
                    </>
                  ) : (
                    l.text
                  )}
                </div>
              ))}

              <div className="flex items-center text-white pt-1">
                <span className="text-emerald-400">guest@karvion</span>
                <span className="text-neutral-400">:~$ </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      runCmd(input);
                      setInput("");
                    }
                  }}
                  aria-label="Terminal command input"
                  className="flex-1 bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#89AACC]/60 rounded px-1 text-white font-mono-tech"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-white/10 bg-black/40 flex flex-wrap gap-2 justify-center">
              {["help", "services", "vps", "products", "security-scope", "stack", "contact", "quote", "clear"].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCmd(cmd)}
                  className="px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-neutral-300 bg-white/5 rounded-full border border-white/10 hover:border-[#89AACC]/60 hover:text-white cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
