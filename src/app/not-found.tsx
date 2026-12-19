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
    <div className="min-h-[80vh] bg-[#0a0a0a] text-white flex items-center justify-center px-6 pt-24">
      <div className="liquid-glass rounded-3xl p-8 sm:p-12 border border-white/10 max-w-lg text-center space-y-4">
        <div className="text-6xl font-display italic accent-text-gradient">404</div>
        <h1 className="text-2xl font-semibold">Route Not Found</h1>
        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
          The page you requested does not exist or may have moved. Explore our services directory or return home.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" /> Return Home
          </Link>
          <Link href="/services/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white">
            Explore Services
          </Link>
          <Link href="/company-profile/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-[#89AACC]">
            Company Profile
          </Link>
          <Link href="/contact/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
