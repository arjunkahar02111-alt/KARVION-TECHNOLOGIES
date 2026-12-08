import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Administrator Console | Karvion Technologies",
  description: "Protected administration dashboard for Karvion Technologies.",
  path: "/admin/",
  noindex: true,
});

export default function AdminPage() {
  return <AdminDashboardClient />;
}
