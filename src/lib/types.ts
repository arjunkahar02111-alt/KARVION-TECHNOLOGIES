export type ProductStatus =
  | "In Development"
  | "Beta"
  | "Available"
  | "Coming Soon"
  | "Discontinued";

export type EnquiryStatus =
  | "New"
  | "Under Review"
  | "Contacted"
  | "Discussion"
  | "Proposal Sent"
  | "Negotiation"
  | "Approved"
  | "Rejected"
  | "Completed";

export type TicketStatus =
  | "Open"
  | "In Progress"
  | "Waiting on Client"
  | "Resolved"
  | "Closed";

export type BlogStatus = "Draft" | "Scheduled" | "Published";

export type ContentTypeLabel =
  | "Company Research"
  | "Technical Guide"
  | "Tutorial"
  | "Opinion"
  | "News Commentary";

export type SearchIntent =
  | "Informational"
  | "Commercial investigation"
  | "Transactional"
  | "Navigational"
  | "Local intent"
  | "Long-tail intent";

export interface ServiceItem {
  slug: string;
  title: string;
  divisionSlug: string;
  divisionTitle: string;
  tagline: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  seoDescription: string;
  whatItIs: string;
  problemsSolved: string[];
  whoNeedsIt: string[];
  whatWeProvide: string;
  capabilities: string[];
  technologies: string[];
  deliverables: string[];
  commonQuestions: { q: string; a: string }[];
  ctaLabel: string;
  relatedSlugs: string[];
  requiresAuthorizationNotice?: boolean;
  authorizationNotice?: string;
  scopeClarityNotice?: string;
  isFeatured?: boolean;
  isPublished?: boolean;
}

export interface ServiceDivision {
  slug: string;
  title: string;
  shortTitle: string;
  icon: string;
  summary: string;
  subServices: string[];
  technologies: string[];
  requiresAuthorizationNotice?: boolean;
  authorizationSummary?: string;
}

export interface ProductItem {
  slug: string;
  name: string;
  tagline: string;
  status: ProductStatus;
  overview: string;
  problemSolved: string;
  capabilities: string[];
  features: string[];
  intendedUsers: string[];
  techStack: string[];
  docsPath?: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
}

export interface ProjectItem {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  designation: "Internal Product R&D" | "Verified Engineering Build" | "Client Engagement";
  status: "Deployed" | "Active" | "In Development" | "Archived";
  description: string;
  problemStatement: string;
  solutionProvided: string;
  features: string[];
  technologies: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  completionDate?: string;
  caseStudySections: { heading: string; body: string }[];
  isFeatured: boolean;
  isPublished: boolean;
}

export interface BlogPost {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  category: string;
  contentType: ContentTypeLabel;
  tags: string[];
  authorName: string;
  authorRole: string;
  readingTime: string;
  publishedAt: string;
  updatedAt: string;
  status: BlogStatus;
  isFeatured: boolean;
  relatedServiceSlugs: string[];
  sections: { heading: string; paragraphs: string[] }[];
  faqs?: { q: string; a: string }[];
  seoTitle: string;
  seoDescription: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  organization: string;
  role: string;
  feedback: string;
  projectCategory: string;
  hasPermission: boolean;
  isVerified: boolean;
  isPublished: boolean;
}

export interface KeywordEntry {
  id: string;
  keyword: string;
  intent: SearchIntent;
  serviceCategory: string;
  targetUrl: string;
  market: string;
  monthlyVolume: number | null;
  difficulty: number | null;
  competition: string;
  priority: "High" | "Medium" | "Low";
  currentRanking: number | null;
  impressions: number | null;
  clicks: number | null;
  conversionValue: string;
  lastReviewedDate: string;
  dataSource: string;
}

export interface SiteConfig {
  companyName: string;
  tagline: string;
  domain: string;
  officialEmail: string;
  whatsappNumber: string;
  businessHours: string;
  socialLinks: {
    linkedin: string;
    github: string;
    instagram: string;
    x: string;
  };
  maintenanceMode: boolean;
  announcementText: string;
  announcementHref: string;
  budgetTiers: string[];
  googleVerification: string;
  bingVerification: string;
  yandexVerification: string;
}
