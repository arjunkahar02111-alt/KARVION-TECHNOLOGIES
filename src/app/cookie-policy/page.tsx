import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Cookie Policy & Preferences | Karvion Technologies",
  description: "Details on essential security cookies and optional first-party analytics preferences at Karvion Technologies.",
  path: "/cookie-policy/",
});

export default function CookiePolicyPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// PRIVACY CONTROLS"
        title="Cookie"
        accentTitle="policy"
        description="Transparent information about essential cookies and analytics preferences."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Cookie Policy", path: "/cookie-policy/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 border border-white/10 space-y-4">
          <h2 className="text-xl font-display italic text-white">1. Strictly Necessary Cookies</h2>
          <p>
            Used for administrator authentication sessions (`HttpOnly`, `Secure`, `SameSite=Lax`), CSRF protection, and saving your cookie consent choice.
          </p>
          <h2 className="text-xl font-display italic text-white">2. Optional First-Party Analytics</h2>
          <p>
            When permitted, we log aggregated page views and device categories without selling personal browsing profiles. You can choose &ldquo;Essential Only&rdquo; at any time.
          </p>
        </div>
      </div>
    </div>
  );
}
