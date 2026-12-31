import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { pageGraphJsonLd } from "@/lib/seo";

export function PageHeader({
  eyebrow,
  title,
  accentTitle,
  description,
  breadcrumbs,
  omitStructuredData = false,
}: {
  eyebrow: string;
  title: string;
  accentTitle?: string;
  description: string;
  breadcrumbs: Array<{ name: string; path: string }>;
  omitStructuredData?: boolean;
}) {
  const pageTitle = accentTitle ? `${title} ${accentTitle}` : title;
  const currentPath = breadcrumbs[breadcrumbs.length - 1]?.path || "/";
  const cleanEyebrow = eyebrow.replace(/^\/\/\s*/, "").trim();

  return (
    <section className="relative w-full bg-[#06080d] text-white pt-28 sm:pt-32 pb-12 px-6 md:px-12 overflow-hidden">
      <AmbientBackdrop variant="default" />
      <div className="hero-perspective-grid absolute inset-0 pointer-events-none opacity-65" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[260px] rounded-full opacity-45 blur-3xl"
        style={{
          background: "radial-gradient(ellipse at center, rgba(56,189,248,0.22) 0%, rgba(59,130,246,0.08) 52%, transparent 76%)",
        }}
      />
      {!omitStructuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              pageGraphJsonLd({
                name: pageTitle,
                description,
                path: currentPath,
                breadcrumbs,
              })
            ),
          }}
        />
      ) : null}
      <div className="relative z-10 max-w-[1200px] mx-auto">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400 mb-6">
          {breadcrumbs.map((b, i) => (
            <span key={b.path} className="inline-flex items-center gap-1.5">
              {i > 0 && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
                  <span className="sr-only">/</span>
                </>
              )}
              {i === breadcrumbs.length - 1 ? (
                <span className="text-neutral-200">{b.name}</span>
              ) : (
                <Link href={b.path} className="hover:text-[#89AACC] transition-colors nav-underline">
                  {b.name}
                </Link>
              )}
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 text-xs font-medium text-[#89AACC] uppercase tracking-[0.18em] mb-3.5">
          <span className="w-6 h-px bg-[#89AACC]/60" />
          <span>{cleanEyebrow}</span>
        </div>

        <h1 className="hero-entrance text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.032em] text-white mb-4 leading-[1.06]">
          <span>{title}</span>
          {accentTitle ? (
            <>
              {" "}
              <span className="font-tech font-semibold accent-text-gradient">
                {accentTitle}
              </span>
            </>
          ) : null}
        </h1>
        <p className="hero-entrance-delay-1 text-sm sm:text-base text-neutral-300 font-normal max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#06080d] z-[5]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent z-10" aria-hidden="true" />
    </section>
  );
}
