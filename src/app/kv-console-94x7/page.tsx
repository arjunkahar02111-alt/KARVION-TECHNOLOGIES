import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Operations Console | Karvion Technologies",
  description: "Protected administration console for Karvion Technologies.",
  path: "/kv-console-94x7/",
  noindex: true,
  follow: false,
  omitCanonical: true,
});

export default function AdminConsolePage() {
  return (
    <div data-karvion-admin-root="1" className="fixed inset-0 z-[95] bg-[#0a0a0a] overflow-y-auto">
      <AdminDashboardClient />
    </div>
  );
}
