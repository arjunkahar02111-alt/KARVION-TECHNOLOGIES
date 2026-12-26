"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  FileText,
  Linkedin,
  Mail,
  Menu,
  MessageSquare,
  Search,
  Shield,
  X,
} from "lucide-react";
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
  const [isAdminDom, setIsAdminDom] = useState(false);

  useEffect(() => {
    setIsAdminDom(Boolean(document.querySelector('[data-karvion-admin-root="1"]')));
  }, [pathname]);

  const isAdminSurface = Boolean(pathname?.startsWith("/kv-console-94x7")) || isAdminDom;

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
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
    if (isAdminSurface) return;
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
  }, [pathname, cookieChoice, isAdminSurface]);

  if (isAdminSurface) {
    return <>{children}</>;
  }

  if (config.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center px-6">
        <div className="rounded-2xl bg-[#111318] p-8 sm:p-10 border border-white/15 max-w-lg text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#93c5fd]">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-xs font-medium uppercase tracking-wider text-[#93c5fd]">
            Scheduled Maintenance
          </div>
          <h1 className="text-2xl font-semibold text-white">{config.companyName}</h1>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Our public web platform is undergoing scheduled maintenance and security updates. Active clients and
            urgent enquiries can reach our engineering team directly at{" "}
            <a href={`mailto:${config.officialEmail}`} className="text-[#93c5fd] hover:underline">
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
      <div className="bg-[#09090b] text-white font-body selection:bg-[#3b82f6]/30 selection:text-white relative min-h-screen flex flex-col overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:text-xs focus:font-semibold"
        >
          Skip to main content
        </a>

        {/* Clean Enterprise Fixed Navigation Bar */}
        <header
          className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-150 ${
            scrolled
              ? "bg-[#09090b]/95 backdrop-blur-md border-b border-white/10"
              : "bg-[#09090b]/85 backdrop-blur-md border-b border-white/[0.06]"
          }`}
        >
          {config.announcementText ? (
            <div className="w-full bg-[#111318] border-b border-white/10 text-center py-1.5 px-4 text-xs text-neutral-300">
              <Link href={config.announcementHref || "/contact/"} className="hover:text-white transition-colors">
                {config.announcementText}
              </Link>
            </div>
          ) : null}

          <div className="px-6 md:px-10 py-3.5">
            <PillNav
              logo={
                <span className="w-8 h-8 rounded-lg border border-white/15 bg-[#111318] flex items-center justify-center overflow-hidden">
                  <img
                    src="/images/karvion-logo-xs.webp"
                    alt="KARVION TECHNOLOGIES official company logo"
                    width={32}
                    height={32}
                    decoding="async"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </span>
              }
              logoHref="/"
              logoLabel="KARVION TECHNOLOGIES"
              items={navItems}
              activeHref={pathname || "/"}
              rightSlot={
                <>
                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-neutral-300 hover:text-white bg-[#111318] hover:bg-[#171a21] border border-white/10 transition-colors cursor-pointer"
                    aria-label="Global Search (Ctrl+K)"
                    title="Search site (Ctrl+K)"
                  >
                    <Search className="w-3.5 h-3.5 text-neutral-400" />
                    <span className="hidden xl:inline">Search</span>
                    <kbd className="text-[10px] font-mono-tech text-neutral-500 hidden xl:inline">Ctrl+K</kbd>
                  </button>

                  {config.socialLinks.linkedin ? (
                    <a
                      href={config.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="hidden xl:inline-flex items-center justify-center w-8 h-8 rounded-lg text-neutral-300 hover:text-white bg-[#111318] border border-white/10 transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  ) : null}

                  <Link
                    href="/contact/"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg px-4 py-2 bg-white text-black hover:bg-neutral-200 transition-colors shrink-0"
                  >
                    <span>Contact Us</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setMobileOpen((v) => !v)}
                    className="lg:hidden p-2 rounded-lg bg-[#111318] border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
                    aria-label="Toggle Mobile Menu"
                    aria-expanded={mobileOpen}
                  >
                    {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                  </button>
                </>
              }
            />
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="bg-[#111318] border-t border-white/10 px-6 py-4 shadow-2xl flex flex-col gap-1 lg:hidden max-h-[80vh] overflow-y-auto"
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
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`text-sm font-medium py-2.5 px-3 rounded-lg transition-colors ${
                      pathname === item.href
                        ? "bg-white/10 text-white"
                        : "text-neutral-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setCmdOpen(true);
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-neutral-200 flex items-center justify-center gap-1.5"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Search
                  </button>
                  <Link
                    href="/contact/"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 py-2.5 rounded-lg bg-white text-black font-semibold text-xs flex items-center justify-center gap-1.5"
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
        <footer className="relative w-full bg-[#09090b] text-white border-t border-white/10 pt-14 pb-12">
          <div className="max-w-[1200px] mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg border border-white/15 bg-[#111318] flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src="/images/karvion-logo-sm.webp"
                      alt="KARVION TECHNOLOGIES official company logo"
                      width={36}
                      height={36}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </span>
                  <div>
                    <span className="block text-sm font-semibold tracking-tight text-white">
                      KARVION TECHNOLOGIES
                    </span>
                    <span className="block text-xs text-neutral-400">
                      Software, AI, Security &amp; Cloud · India
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm">
                  Engineering reliable software, AI workflows, APIs, managed cloud servers, and authorized security testing for businesses worldwide via{" "}
                  <Link href="/company-profile/" className="text-[#93c5fd] hover:underline">
                    karviontechnologies.in
                  </Link>
                  .
                </p>
                <a
                  href={`mailto:${config.officialEmail}`}
                  className="inline-flex items-center gap-2 text-xs text-[#93c5fd] hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {config.officialEmail}
                </a>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#111318] border border-white/10 hover:border-white/25 text-xs text-neutral-300 hover:text-white cursor-pointer transition-colors"
                  >
                    <Search className="w-3.5 h-3.5 text-neutral-400" />
                    Search Documentation &amp; Services (Ctrl+K)
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-200 mb-4">Company</h3>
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
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-200 mb-4">Services</h3>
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
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-200 mb-4">Tools &amp; Planning</h3>
                <ul className="space-y-2.5 text-xs text-neutral-400">
                  <li><Link href="/free-tools/" className="hover:text-white transition-colors">Free Dev Tools</Link></li>
                  <li><Link href="/free-seo-tools/" className="hover:text-white transition-colors">Free SEO Tools</Link></li>
                  <li><Link href="/project-planner/" className="hover:text-white transition-colors">Project Planner</Link></li>
                  <li><Link href="/project-estimator/" className="hover:text-white transition-colors">Cost Estimator</Link></li>
                  <li><Link href="/pricing/" className="hover:text-white transition-colors">Pricing &amp; Models</Link></li>
                  <li><Link href="/consultation/" className="hover:text-white transition-colors">Consultation</Link></li>
                  <li><Link href="/assistant/" className="hover:text-white transition-colors">Help &amp; Scope Assistant</Link></li>
                  <li><Link href="/track-enquiry/" className="hover:text-white transition-colors">Track Enquiry</Link></li>
                  <li><Link href="/support/" className="hover:text-white transition-colors">Support Center</Link></li>
                  <li><Link href="/security-center/" className="hover:text-white transition-colors">Security Center</Link></li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-200 mb-4">Docs &amp; Legal</h3>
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

            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <p>© {new Date().getFullYear()} KARVION TECHNOLOGIES · India · karviontechnologies.in</p>
                <SystemHealthBadge />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/about/arjun-kahar/"
                  className="text-neutral-400 hover:text-white transition-colors"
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
              </div>
            </div>
          </div>
        </footer>

        {/* Scroll-to-Top Floating Button */}
        <AnimatePresence>
          {scrolled && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              className="fixed bottom-4 right-4 z-40 w-10 h-10 rounded-full bg-[#151821] border border-white/15 flex items-center justify-center text-neutral-300 hover:text-white hover:border-white/30 cursor-pointer shadow-lg"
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
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[65] bg-[#151821] rounded-2xl p-4 border border-white/15 shadow-2xl"
            >
              <p className="text-xs text-neutral-300 leading-relaxed mb-3">
                We use essential cookies for security, optional first-party analytics, and Google AdSense advertising cookies on public pages. See our{" "}
                <Link href="/cookie-policy/" className="text-[#93c5fd] underline">
                  Cookie Policy
                </Link>{" "}
                and{" "}
                <Link href="/privacy-policy/" className="text-[#93c5fd] underline">
                  Privacy Policy
                </Link>
                .
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => handleCookie("essential")}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => handleCookie("all")}
                  className="px-3.5 py-1.5 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 cursor-pointer"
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
          onNavigate={(href) => {
            setCmdOpen(false);
            router.push(href);
          }}
        />

        {/* Smart Popup Runtime & Help Desk Widget */}
        {!isAdminSurface ? (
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
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [answer, setAnswer] = useState<{ text: string; links: Array<{ label: string; href: string }> } | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setHits([]);
    setAnswer(null);
    setTimeout(() => inputRef.current?.focus(), 40);
  }, [open]);

  const askQuickAnswer = async () => {
    if (query.trim().length < 2 || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/ai/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query.trim(), pagePath: "/" }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok && json.data?.answer) {
        setAnswer({ text: json.data.answer, links: json.data.links || [] });
      }
    } finally {
      setBusy(false);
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
    { type: "Action", title: "Start a Project / Request Quote", subtitle: "Open the project enquiry form", href: "/contact/" },
    { type: "Page", title: "All 14 Service Divisions", subtitle: "/services/", href: "/services/" },
    { type: "Page", title: "VPS & Cloud Operations Hub", subtitle: "/vps-cloud/", href: "/vps-cloud/" },
    { type: "Page", title: "Solutions by Business Need", subtitle: "/solutions/", href: "/solutions/" },
    { type: "Page", title: "Proprietary Products", subtitle: "/products/", href: "/products/" },
    { type: "Page", title: "Cybersecurity & Pentesting", subtitle: "/services/cybersecurity/", href: "/services/cybersecurity/" },
    { type: "Page", title: "AI & LLM Engineering", subtitle: "/services/ai-development/", href: "/services/ai-development/" },
    { type: "Page", title: "Free Dev & Security Tools", subtitle: "/free-tools/", href: "/free-tools/" },
    { type: "Tool", title: "Security Headers & TLS Checker", subtitle: "/free-tools/?tool=security-headers", href: "/free-tools/?tool=security-headers" },
    { type: "Tool", title: "JWT Token Decoder (Local)", subtitle: "/free-tools/?tool=jwt", href: "/free-tools/?tool=jwt" },
    { type: "Tool", title: "IP Subnet / CIDR Calculator", subtitle: "/free-tools/?tool=subnet", href: "/free-tools/?tool=subnet" },
    { type: "Tool", title: "SEO Meta & SERP Preview", subtitle: "/free-seo-tools/?tool=meta", href: "/free-seo-tools/?tool=meta" },
    { type: "Tool", title: "JSON-LD Schema Generator", subtitle: "/free-seo-tools/?tool=schema", href: "/free-seo-tools/?tool=schema" },
    { type: "Tool", title: "Project Cost Estimator", subtitle: "/project-estimator/", href: "/project-estimator/" },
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
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-start justify-center pt-20 px-4 bg-black/75 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111318] w-full max-w-xl rounded-2xl border border-white/15 shadow-2xl overflow-hidden text-white"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search className="w-4 h-4 text-neutral-400 shrink-0" />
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
                placeholder="Search services, products, tools, FAQs, or articles..."
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder-neutral-500"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {query.trim().length >= 3 ? (
                <div className="px-1.5 pt-1 pb-1.5">
                  {answer ? (
                    <div className="rounded-xl bg-[#161922] border border-white/10 p-3.5 text-xs space-y-2">
                      <div className="text-[11px] font-medium text-[#93c5fd] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" /> Quick Answer
                      </div>
                      <p className="text-neutral-200 leading-relaxed">{answer.text}</p>
                      {answer.links.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {answer.links.map((l) => (
                            <button
                              key={l.href + l.label}
                              type="button"
                              onClick={() => onNavigate(l.href)}
                              className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] text-[#93c5fd] hover:text-white cursor-pointer"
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
                      disabled={busy}
                      onClick={() => void askQuickAnswer()}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#161922] border border-white/10 hover:border-white/25 text-xs text-white cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5 text-[#93c5fd]" />
                        {busy ? "Searching documentation..." : `Get quick answer for "${query.trim()}"`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
                    </button>
                  )}
                </div>
              ) : null}

              {items.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400">
                  No matching pages found. Try &ldquo;cybersecurity&rdquo;, &ldquo;vps&rdquo;, or &ldquo;api&rdquo;.
                </div>
              ) : (
                items.map((item, idx) => (
                  <button
                    key={`${item.href}-${idx}`}
                    type="button"
                    onClick={() => onNavigate(item.href)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#93c5fd] shrink-0">
                        {item.type === "Service" ? (
                          <Shield className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm text-white truncate">{item.title}</div>
                        <div className="text-[11px] text-neutral-400 truncate">
                          {item.type} · {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white shrink-0" />
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-white/10 bg-[#09090b] flex items-center justify-between text-[11px] text-neutral-400">
              <span>Enter to open · Esc to close</span>
              <button
                type="button"
                onClick={() => onNavigate("/assistant/")}
                className="text-[#93c5fd] hover:underline cursor-pointer"
              >
                Open Full Help Desk
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
