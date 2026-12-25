import type { EmailCategory, EmailPriority, EnquiryStatus } from "@/lib/types";

export const CRM_PIPELINE_STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "In Discussion",
  "Qualified",
  "Converted",
  "Not Interested",
  "Closed",
];

export const ALL_ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Received",
  "Under Review",
  "Additional Information Required",
  "Contacted",
  "Discussion Required",
  "In Discussion",
  "Discussion",
  "Qualified",
  "Proposal Prepared",
  "Proposal Sent",
  "Negotiation",
  "Approved",
  "Converted",
  "In Progress",
  "Not Interested",
  "Rejected",
  "Completed",
  "Closed",
];

export const EMAIL_CATEGORIES: EmailCategory[] = [
  "Inquiry",
  "Support Request",
  "Business Proposal",
  "General",
];

const IST_TIMEZONE = "Asia/Kolkata";

export function formatIstDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
  return `${formatted} IST`;
}

export function formatIstShort(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);

  const nowKey = getIstDayKey(new Date());
  const msgKey = getIstDayKey(d);
  if (nowKey === msgKey) {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: IST_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d);
  }
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function getIstDayKey(dateInput: Date | string): string {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export type ChronoGroup = "Today" | "Yesterday" | "This Week" | "This Month" | "Earlier";

export function getChronoGroup(iso: string): ChronoGroup {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Earlier";

  const now = new Date();
  const todayKey = getIstDayKey(now);
  const yesterdayDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayKey = getIstDayKey(yesterdayDate);
  const msgKey = getIstDayKey(d);

  if (msgKey === todayKey) return "Today";
  if (msgKey === yesterdayKey) return "Yesterday";

  const weekAgoKey = getIstDayKey(new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000));
  if (msgKey >= weekAgoKey) return "This Week";

  if (msgKey.slice(0, 7) === todayKey.slice(0, 7)) return "This Month";
  return "Earlier";
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "New":
    case "Received":
      return "bg-sky-500/15 text-sky-300 border-sky-500/35";
    case "Contacted":
    case "Under Review":
      return "bg-[#89AACC]/15 text-[#a8c6e5] border-[#89AACC]/35";
    case "Additional Information Required":
      return "bg-amber-500/20 text-amber-200 border-amber-500/45";
    case "In Discussion":
    case "Discussion":
    case "Discussion Required":
    case "Proposal Prepared":
    case "Proposal Sent":
    case "Negotiation":
      return "bg-amber-500/15 text-amber-300 border-amber-500/35";
    case "Qualified":
      return "bg-violet-500/15 text-violet-300 border-violet-500/35";
    case "Converted":
    case "Approved":
    case "In Progress":
    case "Completed":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
    case "Not Interested":
    case "Rejected":
      return "bg-rose-500/15 text-rose-300 border-rose-500/35";
    case "Closed":
    default:
      return "bg-white/10 text-neutral-300 border-white/15";
  }
}

export function getCategoryBadgeClass(category: EmailCategory | string): string {
  switch (category) {
    case "Support Request":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "Business Proposal":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Inquiry":
      return "bg-[#89AACC]/15 text-[#a8c6e5] border-[#89AACC]/30";
    default:
      return "bg-white/10 text-neutral-300 border-white/15";
  }
}

export function getPriorityBadgeClass(priority: EmailPriority | string): string {
  if (priority === "Urgent") return "bg-rose-500/20 text-rose-300 border-rose-500/40";
  if (priority === "High") return "bg-amber-500/15 text-amber-300 border-amber-500/35";
  return "bg-white/5 text-neutral-400 border-white/10";
}
