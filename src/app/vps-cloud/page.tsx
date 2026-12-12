import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { VpsOperationsShowcase } from "@/components/VpsOperationsShowcase";
import { getAllProjects } from "@/lib/db";
import { buildMetadata, serviceJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "VPS Selling, Management & Security | Karvion Technologies",
  description:
    "Custom NVMe Linux VPS selling & provisioning, managed server updates, live security checking, Docker isolation, Nginx TLS, and encrypted off-site backups.",
  path: "/vps-cloud/",
});

export default function VpsCloudPage() {
  const cloudProjects = getAllProjects().filter((p) => p.category === "Cloud & Infrastructure");

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            serviceJsonLd({
              name: "Managed Linux VPS Hosting & Cloud Operations",
              description:
                "Custom NVMe Linux VPS provisioning, automated OS & security patching, Docker isolation, Nginx TLS, and encrypted off-site backups.",
              path: "/vps-cloud/",
            })
          ),
        }}
      />
      <PageHeader
        eyebrow="// VPS SELLING, MANAGEMENT & DEVOPS"
        title="VPS selling &"
        accentTitle="managed cloud ops"
        description="Custom-sized NVMe Linux VPS provisioning & selling, automated OS/security updates, periodic server security checking, Docker isolation, and encrypted backup recovery."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
          { name: "VPS & Cloud Hub", path: "/vps-cloud/" },
        ]}
      />

      <VpsOperationsShowcase showLiveChecker />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-display italic text-white">Verified Cloud &amp; VPS Projects</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/services/vps-selling-hosting/" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs">
              Order Custom VPS <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/contact/?service=VPS%20Management%2C%20Updates%20%26%20Security%20Checking" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs">
              Request VPS Management <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cloudProjects.map((proj) => (
            <Link
              key={proj.slug}
              href={`/projects/${proj.slug}/`}
              className="liquid-glass rounded-3xl overflow-hidden border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col"
            >
              <div className="h-44 bg-[#0b0d12]">
                <img
                  src={proj.imageUrl}
                  alt={`${proj.title} architecture diagram`}
                  width={800}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">{proj.status}</div>
                  <h3 className="text-base font-semibold text-white mt-1">{proj.title}</h3>
                  <p className="text-xs text-neutral-400 mt-1">{proj.subtitle}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3">
                  {proj.technologies.slice(0, 4).map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-neutral-300">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
