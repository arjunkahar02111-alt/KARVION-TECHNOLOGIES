import Link from "next/link";
import { ChevronRight } from "lucide-react";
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
    <section className="relative w-full bg-[#09090b] text-white pt-28 sm:pt-32 pb-12 px-6 md:px-12 border-b border-white/10">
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
      <div className="max-w-[1200px] mx-auto">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400 mb-5">
          {breadcrumbs.map((b, i) => (
            <span key={b.path} className="inline-flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />}
              {i === breadcrumbs.length - 1 ? (
                <span className="text-neutral-200">{b.name}</span>
              ) : (
                <Link href={b.path} className="hover:text-white transition-colors">
                  {b.name}
                </Link>
              )}
            </span>
          ))}
        </nav>

        <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-3">
          {cleanEyebrow}
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-white mb-4 max-w-4xl leading-[1.12]">
          {title}
          {accentTitle ? (
            <>
              {" "}
              <span className="text-[#93c5fd]">{accentTitle}</span>
            </>
          ) : null}
        </h1>
        <p className="text-sm sm:text-base text-neutral-300 font-normal max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}
