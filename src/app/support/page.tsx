import { PageHeader } from "@/components/PageHeader";
import { SupportCenterClient } from "@/components/SupportCenterClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Client Support Center | Karvion Technologies",
  description:
    "Open a support ticket, track resolution status, or request technical maintenance from Karvion Technologies.",
  path: "/support/",
});

export default function SupportPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// CLIENT SUPPORT"
        title="Support"
        accentTitle="center"
        description="Submit a technical, billing, API, or maintenance support ticket and track engineering responses."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Support Center", path: "/support/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12">
        <SupportCenterClient />
      </div>
    </div>
  );
}
