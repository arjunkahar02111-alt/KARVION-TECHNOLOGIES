import Link from "next/link";
import { Mail, Clock, Globe, ArrowRight } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHeader } from "@/components/PageHeader";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Contact & Request a Quote | Karvion Technologies",
  description:
    "Contact Karvion Technologies (admin@karviontechnologies.in) to start a software, AI, API, mobile, cloud, or authorized cybersecurity project.",
  path: "/contact/",
});

export default function ContactPage() {
  const cfg = getSiteConfig();
  const servicesList = [
    ...SERVICE_DIVISIONS.map((d) => d.title),
    "Penetration Testing Services",
    "Web Application Security Testing",
    "API Security Testing",
    "Custom Software Development",
    "Custom API Development",
    "SaaS Development",
    "AI Chatbot Development",
    "AI Agent Development",
    "Custom Telegram Bot Development",
    "Custom Discord Bot Development",
    "Third-Party Reselling, Digital Storefronts & Fulfillment Systems",
    "Linux Server Administration",
    "VPS Management, Updates & Security Checking",
    "VPS Selling, Provisioning & Managed Cloud Servers",
    "Business Automation",
  ];

  const defaultService = servicesList[0];

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Karvion Technologies",
    url: canonicalUrl("/contact/"),
    mainEntity: {
      "@id": ORGANIZATION_ID,
    },
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} />
      <PageHeader
        eyebrow="Client Enquiry & Quotation"
        title="Start your"
        accentTitle="project"
        description="Submit your requirements below. Every enquiry receives a unique tracking reference and automatic confirmation."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact/" },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28 self-start">
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Official Channels</h2>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#89AACC] shrink-0 mt-1" />
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Business Email</div>
                <a href={`mailto:${cfg.officialEmail}`} className="text-xs sm:text-sm text-white hover:text-[#89AACC]">
                  {cfg.officialEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#89AACC] shrink-0 mt-1" />
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Business Hours</div>
                <p className="text-xs text-neutral-300 leading-relaxed">{cfg.businessHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Globe className="w-4 h-4 text-[#89AACC] shrink-0 mt-1" />
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Country &amp; Official Website</div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  KARVION TECHNOLOGIES operates from <strong className="text-white">India</strong> via{" "}
                  <a href="https://www.karviontechnologies.in/" className="text-[#89AACC] hover:underline font-mono-tech">
                    https://www.karviontechnologies.in/
                  </a>
                  , serving individuals, startups, agencies, and enterprises globally.
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-white/10">
              <Link
                href="/track-enquiry/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#89AACC] hover:text-white"
              >
                Already submitted? Track Enquiry Status <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <EnquiryForm
            defaultService={defaultService}
            defaultKind="Project"
            budgetTiers={cfg.budgetTiers}
            servicesList={servicesList}
          />
        </div>
      </div>
    </div>
  );
}
