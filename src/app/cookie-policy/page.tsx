import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Cookie Policy & Preferences | Karvion Technologies",
  description: "Details on essential security cookies, optional first-party analytics, and Google AdSense advertising cookies at Karvion Technologies.",
  path: "/cookie-policy/",
});

export default function CookiePolicyPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Privacy Controls"
        title="Cookie"
        accentTitle="policy"
        description="Transparent information about essential security cookies, analytics preferences, and third-party advertising cookies."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Cookie Policy", path: "/cookie-policy/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-12 text-sm text-neutral-300 font-light leading-relaxed">
        <div className="liquid-glass rounded-3xl p-7 sm:p-8 border border-white/10 space-y-5">
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">1. Strictly Necessary Cookies</h2>
            <p>
              Essential cookies are required for platform security, authenticated Client Portal and Administrator sessions (<code className="text-neutral-200">HttpOnly</code>, <code className="text-neutral-200">Secure</code>, <code className="text-neutral-200">SameSite=Lax</code>), CSRF protection, and persisting your cookie consent choice in browser storage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">2. Optional First-Party Analytics</h2>
            <p>
              When permitted, we collect aggregated page-view counts and device-category metrics (Desktop, Tablet, Mobile) to improve documentation, free tools, and page performance without selling personal browsing profiles. Selecting &ldquo;Essential Only&rdquo; disables optional first-party page telemetry.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">3. Google AdSense &amp; Third-Party Advertising Cookies</h2>
            <p>
              Google AdSense and certified third-party ad vendors may place and read cookies or use web beacons on your browser to serve relevant ads based on prior visits to this website or other websites. You can opt out of personalized advertising via{" "}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#89AACC] underline hover:text-white"
              >
                Google Ads Settings
              </a>{" "}
              or{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#89AACC] underline hover:text-white"
              >
                www.aboutads.info
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-white">4. Managing Cookies in Your Browser</h2>
            <p>
              You can clear, block, or restrict cookies at any time through your web browser settings (Chrome, Edge, Firefox, Safari). Please note that blocking strictly necessary cookies may limit security protections and session-based tools such as the{" "}
              <Link href="/support/" className="text-[#89AACC] underline hover:text-white">
                Support Center
              </Link>
              . Review our full{" "}
              <Link href="/privacy-policy/" className="text-[#89AACC] underline hover:text-white">
                Privacy Policy
              </Link>{" "}
              for contact and data-rights details.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
