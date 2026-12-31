import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "404 — Page Not Found | KARVION TECHNOLOGIES",
  description: "The requested page could not be found on KARVION TECHNOLOGIES.",
  robots: { index: false, follow: false, nocache: true },
};

export default function NotFound() {
  return (
    <div
      className="min-h-[80vh] bg-[#06080d] text-white flex items-center justify-center px-6 pt-24 pb-16"
      style={{
        backgroundImage:
          "radial-gradient(50% 42% at 50% 25%, rgba(56,189,248,0.09) 0%, rgba(6,8,13,0) 70%), linear-gradient(to right, rgba(125,211,252,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.025) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 36px 36px, 36px 36px",
      }}
    >
      <div className="relative rounded-3xl p-8 sm:p-12 bg-[#090e18]/92 backdrop-blur-2xl border border-sky-300/[0.16] shadow-[0_32px_90px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] max-w-lg text-center space-y-5 overflow-hidden">
        <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <div className="font-tech text-6xl sm:text-7xl font-bold tracking-tight accent-text-gradient leading-none">404</div>
        <h1 className="font-tech text-2xl font-bold tracking-tight text-white">Route Not Found</h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          The page you requested does not exist or may have moved. Explore our services directory or return home.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link href="/" className="interactive-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-slate-950 text-xs font-semibold shadow-[0_6px_22px_rgba(56,189,248,0.28)]">
            <ArrowLeft className="w-3.5 h-3.5" /> Return Home
          </Link>
          <Link href="/services/" className="interactive-press px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-xs text-white transition-colors">
            Explore Services
          </Link>
          <Link href="/company-profile/" className="interactive-press px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-xs text-white transition-colors">
            Company Profile
          </Link>
          <Link href="/contact/" className="interactive-press px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-xs text-white transition-colors">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
