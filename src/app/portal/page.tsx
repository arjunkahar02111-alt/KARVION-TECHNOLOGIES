import Link from "next/link";
import { Lock } from "lucide-react";
import { ClientPortalClient } from "@/components/ClientPortalClient";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Client Portal | Karvion Technologies",
  description: "Authenticated Client Portal workspace for active milestones, deliverables, and invoices.",
  path: "/portal/",
  noindex: true,
});

export default function ClientPortalGatePage() {
  const enabled = process.env.ENABLE_CLIENT_PORTAL === "true";

  if (enabled) {
    return <ClientPortalClient />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-6">
      <div className="liquid-glass-strong rounded-3xl p-8 sm:p-10 border border-white/15 max-w-md text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#89AACC]">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-display italic text-white">Karvion Client Portal</h1>
        <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
          The private Client Portal is provisioned in our architecture and disabled until authorized client accounts are
          onboarded. Use the Support Center for active assistance.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/support/" className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs">
            Open Support Center
          </Link>
          <Link href="/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white">
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
