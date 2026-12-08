import { FreeToolsClient } from "@/components/FreeToolsClient";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free Developer & Security Tools Hub | Karvion Technologies",
  description:
    "Free browser-based developer and security tools: password strength checker, JSON formatter, local JWT decoder, Base64, SHA-256 hash, IP subnet calculator, regex tester, and DNS lookup.",
  path: "/free-tools/",
});

export default function FreeToolsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// KARVION FREE TOOLS"
        title="Developer &"
        accentTitle="security utilities"
        description="Free, fast, zero-cost engineering tools processed locally in your browser."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Free Tools", path: "/free-tools/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10">
        <FreeToolsClient />
      </div>
    </div>
  );
}
