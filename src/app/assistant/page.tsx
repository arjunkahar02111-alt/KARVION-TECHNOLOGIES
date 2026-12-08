import { CompanyAssistantClient } from "@/components/CompanyAssistantClient";
import { PageHeader } from "@/components/PageHeader";
import { getAllFaqs } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Karvion Virtual Assistant | Services & FAQ Guide | Karvion Technologies",
  description:
    "Interactive rule-based company assistant helping clients discover services, understand delivery steps, and escalate directly to engineering.",
  path: "/assistant/",
});

export default function AssistantPage() {
  const faqs = getAllFaqs();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// COMPANY ASSISTANT"
        title="Interactive"
        accentTitle="assistant"
        description="Get instant answers from approved Karvion Technologies service guides and FAQs, or escalate directly to our team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Assistant", path: "/assistant/" },
        ]}
      />
      <div className="max-w-4xl mx-auto px-6 md:px-12 pt-10">
        <CompanyAssistantClient faqs={faqs} />
      </div>
    </div>
  );
}
