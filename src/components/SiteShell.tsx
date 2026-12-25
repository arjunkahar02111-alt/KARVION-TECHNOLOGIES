"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Command,
  Linkedin,
  Mail,
  Menu,
  Search,
  Shield,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { CursorAura } from "@/components/CursorAura";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { PillNav } from "@/components/PillNav";
import { GlobalAiCopilot } from "@/components/GlobalAiCopilot";
import { SmartPopupRuntime } from "@/components/SmartPopupRuntime";
import { SystemHealthBadge } from "@/components/SystemHealthBadge";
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
  const isAdminOrPortal = pathname?.startsWith("/admin") || pathname?.startsWith("/portal");

  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [termOpen, setTermOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0);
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
    const saved = localStorage.getItem("karvion_cookie_consent");
    setCookieChoice(saved);
  }, []);

  useEffect(() => {
    if (isAdminOrPortal) return;
    if (cookieChoice === "essential") return;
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
  }, [pathname, cookieChoice, isAdminOrPortal]);

  if (isAdminOrPortal) {
    return <>{children}</>;
  }

  if (config.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-6">
        <div className="liquid-glass-strong rounded-3xl p-8 sm:p-10 border border-white/15 max-w-lg text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#89AACC]">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-[#89AACC]">
            SCHEDULED MAINTENANCE
          </div>
          <h1 className="text-3xl font-display italic text-white">{config.companyName}</h1>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Our public web platform is undergoing scheduled maintenance and security updates. Active clients and
            urgent enquiries can reach our engineering team directly at{" "}
            <a href={`mailto:${config.officialEmail}`} className="text-[#89AACC] hover:underline">
              {config.officialEmail}
            </a>
            .
          </p>
          <div className="pt-2">
            <Link
              href="/admin/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-300 hover:text-white"
            >
              Operator Sign-In →
            </Link>
          </div>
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
      <div className="bg-[#0a0a0a] text-white font-body selection:bg-[#89AACC]/30 selection:text-white relative min-h-screen flex flex-col overflow-x-clip">
        <CursorAura />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:text-xs focus:font-semibold"
        >
          Skip to main content
        </a>

        {/* Scroll Progress Bar (GPU scaleX) */}
        <div className="fixed top-0 left-0 right-0 z-[70] h-[2px] pointer-events-none bg-transparent" aria-hidden="true">
          <div
            className="h-full w-full origin-left accent-gradient transition-transform duration-150 ease-out"
            style={{
              transform: `scaleX(${scrollPct / 100})`,
              boxShadow: "0 0 12px rgba(137, 170, 204, 0.7)",
            }}
          />
        </div>

        {/* Floating Obsidian Pill Header Powered by GSAP PillNav */}
        <header className="fixed top-0 left-0 right-0 z-50 px-4 md:px-8 pt-4 md:pt-5 pointer-events-none">
          {config.announcementText ? (
            <div className="pointer-events-auto max-w-[1320px] mx-auto mb-2 bg-[#141414]/95 backdrop-blur-xl border border-white/10 rounded-full text-center py-1.5 px-4 text-[11px] text-neutral-300">
              <Link href={config.announcementHref || "/contact/"} className="hover:text-[#89AACC] transition-colors">
                {config.announcementText}
              </Link>
            </div>
          ) : null}
          <PillNav
            logo={
              <span className="w-8 h-8 rounded-full border border-white/15 bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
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
            baseColor={scrolled ? "rgba(20, 20, 20, 0.95)" : "rgba(20, 20, 20, 0.85)"}
            pillColor="transparent"
            pillTextColor="#a3a3a3"
            hoverCircleColor="rgba(137, 170, 204, 0.2)"
            hoveredPillTextColor="#ffffff"
            rightSlot={
              <>
                <button
                  type="button"
                  onClick={() => setCmdOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-tech text-neutral-300 hover:text-white bg-[#141414]/90 backdrop-blur-xl border border-white/15 transition-colors cursor-pointer"
                  aria-label="Global Search (Ctrl+K)"
                  title="Search site (Ctrl+K)"
                >
                  <Search className="w-3.5 h-3.5 text-[#89AACC]" />
                  <span className="hidden xl:inline">Search</span>
                  <kbd className="text-[10px] text-neutral-500 hidden xl:inline">Ctrl+K</kbd>
                </button>

                {config.socialLinks.linkedin ? (
                  <a
                    href={config.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="hidden xl:inline-flex items-center justify-center w-8 h-8 rounded-full text-neutral-300 hover:text-white bg-[#141414]/90 backdrop-blur-xl border border-white/15 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                  </a>
                ) : null}

                <div className="relative group shrink-0">
                  <span className="absolute -inset-[2px] rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity blur-[1px] animate-gradient-shift pointer-events-none" />
                  <Link
                    href="/contact/"
                    className="relative inline-flex items-center gap-1.5 text-xs font-semibold rounded-full px-3.5 py-1.5 bg-white text-black hover:bg-[#141414] hover:text-white border border-white/15 transition-colors"
                  >
                    <span>Request Quote</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-full bg-[#141414]/90 border border-white/15 text-neutral-300 hover:text-white cursor-pointer"
                  aria-label="Toggle Mobile Menu"
                  aria-expanded={mobileOpen}
                >
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </>
            }
          />

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto mt-3 max-w-md mx-auto bg-[#141414]/95 backdrop-blur-2xl border border-white/15 rounded-3xl p-5 shadow-2xl flex flex-col gap-1.5 lg:hidden"
              >
                {[
                  ...navItems,
                  { label: "Company Profile", href: "/company-profile/" },
                  { label: "Founder & CEO", href: "/about/arjun-kahar/" },
                  { label: "Free Tools", href: "/free-tools/" },
                  { label: "Case Studies", href: "/case-studies/" },
                  { label: "Pricing & Engagement", href: "/pricing/" },
                  { label: "Support Center", href: "/support/" },
                  { label: "FAQ", href: "/faq/" },
                ].map(
                  (item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`text-sm font-medium py-2 px-4 rounded-xl transition-colors ${
                        pathname === item.href
                          ? "bg-white/15 text-white"
                          : "text-neutral-300 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                )}
                <div className="flex gap-2 mt-2 pt-2 border-t border-white/10">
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
            )}
          </AnimatePresence>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        {/* Enterprise Footer */}
        <footer className="relative w-full bg-[#0a0a0a] text-white border-t border-white/10 pt-12 pb-14 overflow-hidden">
          <AmbientBackdrop variant="subtle" />
          <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10 mb-12">
            <div className="rounded-2xl bg-white/[0.025] border border-white/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400">
              <span className="text-neutral-200">KARVION TECHNOLOGIES · INDIA</span>
              <span className="hidden sm:inline text-neutral-700">/</span>
              <span>Global Engineering &amp; Delivery</span>
              <span className="hidden sm:inline text-neutral-700">/</span>
              <span>Signed RoE Security Governance</span>
              <span className="hidden sm:inline text-neutral-700">/</span>
              <span>Full Source &amp; IP Handover</span>
            </div>
          </div>

          <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full border border-white/15 bg-[#0a0a0a] flex items-center justify-center overflow-hidden shrink-0">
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
                    <span className="block text-[10px] font-mono-tech uppercase tracking-widest text-[#89AACC]">
                      Software · AI · Security · Cloud
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed max-w-sm">
                  KARVION TECHNOLOGIES (India) — Engineering secure, intelligent, and scalable digital solutions for
                  individuals, startups, businesses, and enterprises worldwide via{" "}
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass text-[11px] font-mono-tech text-neutral-300 hover:text-white cursor-pointer"
                  >
                    <Command className="w-3 h-3 text-[#89AACC]" />
                    Ctrl+K Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setTermOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass text-[11px] font-mono-tech text-neutral-300 hover:text-white cursor-pointer"
                  >
                    <Terminal className="w-3 h-3 text-[#89AACC]" />
                    KARVION_OS
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-xs font-mono-tech uppercase tracking-wider text-neutral-300 mb-4">Company</h3>
                <ul className="space-y-2.5 text-xs text-neutral-400">
                  <li><Link href="/about/" className="hover:text-white transition-colors">About Us</Link></li>
                  <li><Link href="/company-profile/" className="hover:text-white transition-colors">Company Profile</Link></li>
                  <li><Link href="/about/arjun-kahar/" className="hover:text-white transition-colors">Founder &amp; CEO</Link></li>
                  <li><Link href="/mission-vision/" className="hover:text-white transition-colors">Mission &amp; Vision</Link></li>
                  <li><Link href="/why-choose-us/" className="hover:text-white transition-colors">Why Choose Us</Link></li>
                  <li><Link href="/trust-center/" className="hover:text-white transition-colors">Trust Center</Link></li>
                  <li><Link href="/how-we-work/" className="hover:text-white transition-colors">How We Work</Link></li>
                  <li><Link href="/industries/" className="hover:text-white transition-colors">Industries</Link></li>
                  <li><Link href="/technologies/" className="hover:text-white transition-colors">Technologies</Link></li>
                  <li><Link href="/projects/" className="hover:text-white transition-colors">Our Projects</Link></li>
                  <li><Link href="/case-studies/" className="hover:text-white transition-colors">Case Studies</Link></li>
                  <li><Link href="/careers/" className="hover:text-white transition-colors">Careers</Link></li>
                  <li><Link href="/partnerships/" className="hover:text-white transition-colors">Partnerships</Link></li>
                  <li><Link href="/contact/" className="hover:text-white transition-colors">Contact Us</Link></li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-xs font-mono-tech uppercase tracking-wider text-neutral-300 mb-4">Services</h3>
                <ul className="space-y-2.5 text-xs text-neutral-400">
                  <li><Link href="/services/" className="hover:text-white transition-colors">All 14 Divisions</Link></li>
                  <li><Link href="/services/cybersecurity/" className="hover:text-white transition-colors">Cybersecurity</Link></li>
                  <li><Link href="/services/penetration-testing/" className="hover:text-white transition-colors">Penetration Testing</Link></li>
                  <li><Link href="/services/software-development/" className="hover:text-white transition-colors">Software Development</Link></li>
                  <li><Link href="/services/web-development/" className="hover:text-white transition-colors">Web Development</Link></li>
                  <li><Link href="/services/mobile-app-development/" className="hover:text-white transition-colors">Mobile Apps</Link></li>
                  <li><Link href="/services/ai-development/" className="hover:text-white transition-colors">AI Engineering</Link></li>
                  <li><Link href="/services/api-development/" className="hover:text-white transition-colors">API Development</Link></li>
                  <li><Link href="/services/database-development/" className="hover:text-white transition-colors">Database Engineering</Link></li>
                  <li><Link href="/services/game-development/" className="hover:text-white transition-colors">Game Development</Link></li>
                  <li><Link href="/services/game-backend-development/" className="hover:text-white transition-colors">Game Backends &amp; APIs</Link></li>
                  <li><Link href="/services/reverse-engineering/" className="hover:text-white transition-colors">Reverse Engineering</Link></li>
                  <li><Link href="/services/vps-management/" className="hover:text-white transition-colors">VPS Management</Link></li>
                  <li><Link href="/vps-cloud/" className="hover:text-white transition-colors">VPS &amp; Cloud Hub</Link></li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-xs font-mono-tech uppercase tracking-wider text-neutral-300 mb-4">Tools &amp; Hubs</h3>
                <ul className="space-y-2.5 text-xs text-neutral-400">
                  <li><Link href="/free-tools/" className="hover:text-white transition-colors">Free Dev Tools</Link></li>
                  <li><Link href="/free-seo-tools/" className="hover:text-white transition-colors">Free SEO Tools</Link></li>
                  <li><Link href="/project-planner/" className="hover:text-white transition-colors">Project Planner</Link></li>
                  <li><Link href="/project-estimator/" className="hover:text-white transition-colors">Cost Estimator</Link></li>
                  <li><Link href="/pricing/" className="hover:text-white transition-colors">Pricing &amp; Models</Link></li>
                  <li><Link href="/consultation/" className="hover:text-white transition-colors">Consultation</Link></li>
                  <li><Link href="/assistant/" className="hover:text-white transition-colors">Company Assistant</Link></li>
                  <li><Link href="/track-enquiry/" className="hover:text-white transition-colors">Track Enquiry</Link></li>
                  <li><Link href="/support/" className="hover:text-white transition-colors">Support Center</Link></li>
                  <li><Link href="/security-center/" className="hover:text-white transition-colors">Security Center</Link></li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-xs font-mono-tech uppercase tracking-wider text-neutral-300 mb-4">Docs &amp; Legal</h3>
                <ul className="space-y-2.5 text-xs text-neutral-400">
                  <li><Link href="/blog/" className="hover:text-white transition-colors">Blog &amp; Insights</Link></li>
                  <li><Link href="/guides/" className="hover:text-white transition-colors">Technical Guides</Link></li>
                  <li><Link href="/insights/" className="hover:text-white transition-colors">Research Insights</Link></li>
                  <li><Link href="/docs/" className="hover:text-white transition-colors">Documentation</Link></li>
                  <li><Link href="/knowledge-base/" className="hover:text-white transition-colors">Knowledge Base</Link></li>
                  <li><Link href="/resources/" className="hover:text-white transition-colors">Code Templates</Link></li>
                  <li><Link href="/glossary/" className="hover:text-white transition-colors">Glossary</Link></li>
                  <li><Link href="/faq/" className="hover:text-white transition-colors">FAQs</Link></li>
                  <li><Link href="/privacy-policy/" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                  <li><Link href="/terms/" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
                  <li><Link href="/cookie-policy/" className="hover:text-white transition-colors">Cookie Policy</Link></li>
                  <li><Link href="/refund-policy/" className="hover:text-white transition-colors">Refund Policy</Link></li>
                  <li><Link href="/service-agreement/" className="hover:text-white transition-colors">Service Agreement</Link></li>
                </ul>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech text-neutral-400">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <p>© {new Date().getFullYear()} KARVION TECHNOLOGIES · India · karviontechnologies.in</p>
                <SystemHealthBadge />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/about/arjun-kahar/"
                  className="text-neutral-400 hover:text-[#89AACC] transition-colors"
                >
                  Founder &amp; CEO: Arjun Kahar
                </Link>
                {config.socialLinks.linkedin ? (
                  <a href={config.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    LinkedIn
                  </a>
                ) : null}
                {config.socialLinks.x ? (
                  <a href={config.socialLinks.x} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    X
                  </a>
                ) : null}
                {config.socialLinks.instagram ? (
                  <a href={config.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    Instagram
                  </a>
                ) : null}
                <Link href="/admin/" className="text-neutral-500 hover:text-neutral-200 transition-colors">
                  Admin Console
                </Link>
              </div>
            </div>
          </div>
        </footer>

        {/* Scroll-to-Top Floating Button */}
        <AnimatePresence>
          {scrolled && (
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
              className="fixed bottom-4 right-4 z-40 w-10 h-10 rounded-full liquid-glass-strong border border-white/20 flex items-center justify-center text-[#89AACC] hover:text-white cursor-pointer shadow-xl"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Cookie Preferences Banner */}
        <AnimatePresence>
          {cookieChoice === null && (
            <motion.div
              role="region"
              aria-label="Cookie Preferences"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[65] liquid-glass-strong rounded-2xl p-4 border border-white/15 shadow-2xl"
            >
              <p className="text-xs text-neutral-300 leading-relaxed mb-3">
                We use essential cookies for security, optional first-party analytics, and Google AdSense advertising cookies on public pages. See our{" "}
                <Link href="/cookie-policy/" className="text-[#89AACC] underline">
                  Cookie Policy
                </Link>{" "}
                and{" "}
                <Link href="/privacy-policy/" className="text-[#89AACC] underline">
                  Privacy Policy
                </Link>
                .
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => handleCookie("essential")}
                  className="interactive-press px-3 py-1.5 rounded-full border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => handleCookie("all")}
                  className="interactive-press px-3.5 py-1.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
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
        {!isAdminOrPortal ? (
          <>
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
  onClose,
  onOpenTerminal,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [aiAnswer, setAiAnswer] = useState<{ text: string; links: Array<{ label: string; href: string }> } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHits([]);
    setAiAnswer(null);
    setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  const askInlineAi = async () => {
    if (query.trim().length < 2 || aiBusy) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query.trim(), pagePath: "/" }),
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
    if (!open || query.trim().length < 2) {
      setHits([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/search/?q=${encodeURIComponent(query.trim())}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.ok && Array.isArray(d.data)) setHits(d.data);
        })
        .catch(() => {});
    }, 180);
    return () => clearTimeout(timer);
  }, [query, open]);

  const quickLinks: SearchHit[] = [
    { type: "Action", title: "Start a Project / Request Quote", subtitle: "Open the project enquiry system", href: "/contact/" },
    { type: "Page", title: "All 14 Service Divisions", subtitle: "/services/", href: "/services/" },
    { type: "Page", title: "VPS & Cloud Operations Hub", subtitle: "/vps-cloud/", href: "/vps-cloud/" },
    { type: "Page", title: "Solutions for Every Need", subtitle: "/solutions/", href: "/solutions/" },
    { type: "Page", title: "Proprietary Products", subtitle: "/products/", href: "/products/" },
    { type: "Page", title: "Cybersecurity & Pentesting", subtitle: "/services/cybersecurity/", href: "/services/cybersecurity/" },
    { type: "Page", title: "AI & LLM Engineering", subtitle: "/services/ai-development/", href: "/services/ai-development/" },
    { type: "Page", title: "Free Dev & Security Tools", subtitle: "/free-tools/", href: "/free-tools/" },
    { type: "Tool", title: "Security Headers & TLS Checker", subtitle: "/free-tools/?tool=security-headers", href: "/free-tools/?tool=security-headers" },
    { type: "Tool", title: "JWT Token Decoder (Local)", subtitle: "/free-tools/?tool=jwt", href: "/free-tools/?tool=jwt" },
    { type: "Tool", title: "IP Subnet / CIDR Calculator", subtitle: "/free-tools/?tool=subnet", href: "/free-tools/?tool=subnet" },
    { type: "Tool", title: "SEO Meta & SERP Preview", subtitle: "/free-seo-tools/?tool=meta", href: "/free-seo-tools/?tool=meta" },
    { type: "Tool", title: "JSON-LD Schema Generator", subtitle: "/free-seo-tools/?tool=schema", href: "/free-seo-tools/?tool=schema" },
    { type: "Tool", title: "Smart Project Cost Estimator", subtitle: "/project-estimator/", href: "/project-estimator/" },
  ];

  const qLower = query.trim().toLowerCase();
  const matchingTools =
    qLower.length >= 2
      ? quickLinks.filter(
          (item) =>
            item.type === "Tool" &&
            (item.title.toLowerCase().includes(qLower) || item.subtitle.toLowerCase().includes(qLower))
        )
      : [];
  const items = qLower.length >= 2 ? [...matchingTools, ...hits] : quickLinks.slice(0, 8);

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
          className="fixed inset-0 z-[80] flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-strong w-full max-w-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden text-white"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <Search className="w-4 h-4 text-[#89AACC] shrink-0" />
              <h2 id="cmd-palette-title" className="sr-only">
                Global Search and Quick Navigation
              </h2>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && items.length > 0) onNavigate(items[0].href);
                }}
                placeholder="Search services, products, case studies, FAQs, or articles..."
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder-neutral-500"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-1.5">
              {query.trim().length >= 3 ? (
                <div className="px-2 pt-1 pb-1.5">
                  {aiAnswer ? (
                    <div className="rounded-2xl bg-[#141414]/95 border border-[#89AACC]/35 p-3.5 text-xs space-y-2">
                      <div className="font-mono-tech text-[10px] uppercase text-[#89AACC] flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3" /> Karvion AI Answer
                      </div>
                      <p className="text-neutral-200 leading-relaxed">{aiAnswer.text}</p>
                      {aiAnswer.links.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {aiAnswer.links.map((l) => (
                            <button
                              key={l.href + l.label}
                              type="button"
                              onClick={() => onNavigate(l.href)}
                              className="px-2.5 py-1 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/35 text-[10px] text-[#a8c6e5] hover:text-white cursor-pointer"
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
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#4E85BF]/15 border border-[#89AACC]/30 hover:border-[#89AACC] text-xs text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-[#89AACC]" />
                        {aiBusy ? "Asking Karvion AI..." : `Ask Karvion AI: "${query.trim()}"`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                    </button>
                  )}
                </div>
              ) : null}

              {items.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono-tech text-neutral-400">
                  No matching pages found. Try &ldquo;cybersecurity&rdquo;, &ldquo;vps&rdquo;, or &ldquo;ai&rdquo;.
                </div>
              ) : (
                items.map((item, idx) => (
                  <button
                    key={`${item.href}-${idx}`}
                    type="button"
                    onClick={() => onNavigate(item.href)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl hover:bg-white/10 transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#89AACC] shrink-0">
                        {item.type === "Service" ? (
                          <Shield className="w-4 h-4" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm text-white truncate">{item.title}</div>
                        <div className="text-[10px] font-mono-tech text-neutral-400 truncate">
                          {item.type.toUpperCase()} · {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white shrink-0" />
                  </button>
                ))
              )}
            </div>

            <div className="px-5 py-2.5 border-t border-white/10 bg-black/40 flex items-center justify-between text-[10px] font-mono-tech text-neutral-400">
              <span>Enter to open · Esc to close</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTerminal();
                }}
                className="text-[#89AACC] hover:underline cursor-pointer"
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
            className="liquid-glass-strong w-full max-w-3xl rounded-3xl text-white shadow-2xl border border-white/20 overflow-hidden"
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
                      <span className="text-neutral-500">:~$ </span>
                      {l.text}
                    </>
                  ) : (
                    l.text
                  )}
                </div>
              ))}

              <div className="flex items-center text-white pt-1">
                <span className="text-emerald-400">guest@karvion</span>
                <span className="text-neutral-500">:~$ </span>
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
                  className="flex-1 bg-transparent outline-none text-white font-mono-tech"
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
