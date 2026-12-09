import type { ServiceDivision } from "@/lib/types";

export type DivisionCategoryId = "all" | "engineering" | "ai-automation" | "security" | "cloud-data";

export const DIVISION_CATEGORIES: Array<{ id: DivisionCategoryId; label: string }> = [
  { id: "all", label: "All 14 Divisions" },
  { id: "engineering", label: "Software, Web & Apps" },
  { id: "ai-automation", label: "AI, APIs & Automation" },
  { id: "security", label: "Cybersecurity & Research" },
  { id: "cloud-data", label: "VPS, Cloud & Data" },
];

const DIVISION_CATEGORY_MAP: Record<string, Exclude<DivisionCategoryId, "all">> = {
  "software-development": "engineering",
  "web-development": "engineering",
  "mobile-app-development": "engineering",
  "ui-ux-engineering": "engineering",
  "game-development": "engineering",
  "ai-development": "ai-automation",
  "api-development": "ai-automation",
  "business-automation": "ai-automation",
  cybersecurity: "security",
  "reverse-engineering": "security",
  "network-engineering": "security",
  "cloud-computing": "cloud-data",
  "database-development": "cloud-data",
  "technology-consulting": "cloud-data",
};

export function getDivisionCategory(slug: string): Exclude<DivisionCategoryId, "all"> {
  return DIVISION_CATEGORY_MAP[slug] || "engineering";
}

export function filterDivisions(
  divisions: ServiceDivision[],
  category: DivisionCategoryId,
  query = ""
): ServiceDivision[] {
  const q = query.trim().toLowerCase();
  return divisions.filter((div) => {
    const matchesCategory = category === "all" || getDivisionCategory(div.slug) === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      div.title.toLowerCase().includes(q) ||
      div.summary.toLowerCase().includes(q) ||
      div.subServices.some((s) => s.toLowerCase().includes(q)) ||
      div.technologies.some((t) => t.toLowerCase().includes(q))
    );
  });
}
