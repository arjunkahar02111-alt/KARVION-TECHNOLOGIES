export type ProductStatus =
  | "In Development"
  | "Beta"
  | "Available"
  | "Coming Soon"
  | "Discontinued";

export type EnquiryStatus =
  | "New"
  | "Received"
  | "Under Review"
  | "Additional Information Required"
  | "Contacted"
  | "Discussion Required"
  | "In Discussion"
  | "Discussion"
  | "Qualified"
  | "Proposal Prepared"
  | "Proposal Sent"
  | "Negotiation"
  | "Approved"
  | "Converted"
  | "In Progress"
  | "Not Interested"
  | "Rejected"
  | "Completed"
  | "Closed";

export type EmailCategory =
  | "Inquiry"
  | "Support Request"
  | "Business Proposal"
  | "General";

export type EmailPriority = "Normal" | "High" | "Urgent";

export interface CrmEmailRecord {
  id: string;
  source: "website_form" | "imap_inbox" | "support_ticket" | "outbound_reply";
  externalId: string;
  imapUid: number | null;
  messageId: string;
  senderName: string;
  senderEmail: string;
  replyToEmail: string;
  recipientEmail: string;
  subject: string;
  preview: string;
  bodyText: string;
  bodyHtmlSafe: string | null;
  category: EmailCategory;
  priority: EmailPriority;
  isRead: boolean;
  isStarred: boolean;
  isImportant: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  hasAttachment: boolean;
  attachmentNames: string[];
  attachmentId: string | null;
  referenceCode: string | null;
  enquiryId: string | null;
  customerId: string | null;
  isDuplicate: boolean;
  receivedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmCustomerRecord {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  companyName: string;
  country: string;
  clientType: string;
  latestSubject: string;
  latestDetails: string;
  status: EnquiryStatus;
  firstContactAt: string;
  lastInteractionAt: string;
  totalMessages: number;
  enquiryCount: number;
  emailCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CrmActivityRecord {
  id: string;
  customerId: string | null;
  enquiryId: string | null;
  emailId: string | null;
  actorEmail: string | null;
  activityType: string;
  title: string;
  detail: string | null;
  createdAt: string;
}

export interface CrmAnalyticsSummary {
  totalInquiries: number;
  newInquiries: number;
  unreadMessages: number;
  activeLeads: number;
  convertedLeads: number;
  archivedInquiries: number;
  todaySubmissions: number;
  weeklySubmissions: number;
  monthlySubmissions: number;
  totalCustomers: number;
  totalEmails: number;
  starredEmails: number;
  importantEmails: number;
  inquiryTrends: Array<{ date: string; label: string; count: number }>;
  monthlyLeadGeneration: Array<{ month: string; label: string; leads: number; converted: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
  inquirySources: Array<{ source: string; count: number }>;
  categoryBreakdown: Array<{ category: string; count: number }>;
  topServices: Array<{ service: string; count: number }>;
}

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
  clientName?: string;
  resultsSummary?: string;
  screenshots?: string[];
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

export interface BlogPostSection {
  heading: string;
  paragraphs: string[];
  codeBlock?: { label: string; code: string };
  diagramUrl?: string;
  diagramAlt?: string;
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
  imageUrl?: string;
  imageAlt?: string;
  relatedServiceSlugs: string[];
  sections: BlogPostSection[];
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

export type TestimonialApprovalStatus = "Pending" | "Approved" | "Rejected";

export interface TestimonialItem {
  id: string;
  clientName: string;
  organization: string;
  role: string;
  feedback: string;
  projectCategory: string;
  avatarUrl?: string;
  externalReviewUrl?: string;
  publishedAt?: string;
  approvalStatus?: TestimonialApprovalStatus;
  isFeatured?: boolean;
  hasPermission: boolean;
  isVerified: boolean;
  isPublished: boolean;
}

export type LeadPriority = "High Priority" | "Medium Priority" | "Low Priority";

export interface LeadScoreCriterion {
  factor: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface LeadScoreBreakdown {
  score: number;
  priority: LeadPriority;
  criteria: LeadScoreCriterion[];
}

export type ClientProjectStatus =
  | "Inquiry Received"
  | "Under Review"
  | "Planning"
  | "In Development"
  | "Testing"
  | "Completed"
  | "On Hold";

export interface ClientEngagementMilestone {
  title: string;
  state: string;
  targetDate: string;
}

export interface ClientEngagementDeliverable {
  name: string;
  type: string;
  status: string;
  fileId?: string;
}

export interface ClientEngagementInvoiceRef {
  invoiceNo: string;
  description: string;
  amount: string;
  status: string;
}

export interface ClientEngagementItem {
  id: string;
  clientEmail: string;
  projectCode: string;
  title: string;
  division: string;
  status: string;
  progressPct: number;
  deadlineAt?: string | null;
  enquiryId?: string | null;
  details: {
    milestones: ClientEngagementMilestone[];
    deliverables: ClientEngagementDeliverable[];
    invoices: ClientEngagementInvoiceRef[];
    summary?: string;
  };
  updatedAt: string;
}

export type ClientServiceStatus = "Active" | "Expiring Soon" | "Pending Renewal" | "Paused" | "Expired";

export interface ClientServiceItem {
  id: string;
  clientEmail: string;
  serviceName: string;
  planTier: string;
  billingCycle: string;
  status: ClientServiceStatus;
  startedAt: string;
  expiresAt: string | null;
  renewalRequested: boolean;
  renewalNote: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ClientInvoiceStatus = "Unpaid" | "Paid" | "Partially Paid" | "Overdue" | "Void";

export interface ClientInvoiceItem {
  id: string;
  clientEmail: string;
  projectCode: string;
  invoiceNumber: string;
  title: string;
  description: string;
  amountDisplay: string;
  currency: string;
  status: ClientInvoiceStatus;
  dueDate: string | null;
  paidAt: string | null;
  receiptRef: string;
  documentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PortalNotificationCategory =
  | "project_update"
  | "milestone"
  | "support_reply"
  | "invoice"
  | "service_expiry"
  | "announcement"
  | "account";

export interface PortalNotificationItem {
  id: string;
  clientEmail: string;
  category: PortalNotificationCategory;
  title: string;
  message: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

export interface ProjectMessageItem {
  id: string;
  engagementId: string;
  senderType: "CLIENT" | "ADMIN";
  senderName: string;
  senderEmail: string;
  messageText: string;
  createdAt: string;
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

export type AnnouncementCategory =
  | "General Update"
  | "Special Offer"
  | "Limited-Time Deal"
  | "New Service"
  | "Important Notice"
  | "Maintenance"
  | "Company News"
  | "Custom Announcement";

export type AnnouncementIcon =
  | "sparkles"
  | "tag"
  | "zap"
  | "rocket"
  | "megaphone"
  | "shield"
  | "wrench"
  | "calendar"
  | "gift"
  | "bell"
  | "none";

export type AnnouncementScrollSpeed = "slow" | "normal" | "fast";

export type AnnouncementPriorityLevel = "Normal" | "High" | "Critical";

export type AnnouncementEventType = "IMPRESSION" | "CTA_CLICK" | "DISMISS" | "CONVERSION";

export type AnnouncementDeviceCategory = "Desktop" | "Mobile" | "Tablet";

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  category: AnnouncementCategory;
  icon: AnnouncementIcon;
  ctaText: string;
  ctaUrl: string;
  startAt: string | null;
  expiresAt: string | null;
  priority: number;
  priorityLevel: AnnouncementPriorityLevel;
  countdownEnabled: boolean;
  countdownLabel: string;
  displayDurationSec: number;
  scrollingEnabled: boolean;
  scrollSpeed: AnnouncementScrollSpeed;
  isActive: boolean;
  dismissible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementDeviceBreakdown {
  device: AnnouncementDeviceCategory;
  impressions: number;
  uniqueImpressions: number;
  clicks: number;
  ctrPct: number;
  conversions: number;
  dismissals: number;
}

export interface AnnouncementCampaignMetrics {
  announcementId: string;
  title: string;
  category: AnnouncementCategory;
  priorityLevel: AnnouncementPriorityLevel;
  lifecycleStatus: "active" | "scheduled" | "expired" | "disabled";
  totalImpressions: number;
  uniqueImpressions: number;
  ctaClicks: number;
  ctrPct: number;
  conversions: number;
  conversionRatePct: number;
  dismissals: number;
  dismissalRatePct: number;
  desktopImpressions: number;
  mobileImpressions: number;
  desktopClicks: number;
  mobileClicks: number;
}

export interface AnnouncementAnalyticsSummary {
  rangeDays: number | null;
  totalImpressions: number;
  uniqueImpressions: number;
  ctaClicks: number;
  ctrPct: number;
  conversions: number;
  conversionRatePct: number;
  dismissals: number;
  dismissalRatePct: number;
  byDevice: AnnouncementDeviceBreakdown[];
  byCampaign: AnnouncementCampaignMetrics[];
  dailyTrend: Array<{
    date: string;
    impressions: number;
    clicks: number;
    conversions: number;
  }>;
}

export type AiKnowledgeCategory =
  | "Company Info"
  | "Services"
  | "Products"
  | "Technical"
  | "Business & Process"
  | "Guidelines"
  | "FAQs";

export type AiIntentType =
  | "service_inquiry"
  | "product_inquiry"
  | "project_planning"
  | "technical_question"
  | "pricing_inquiry"
  | "support_request"
  | "company_info"
  | "contact_request"
  | "documentation_request"
  | "human_handoff";

export interface AiConciergeConfig {
  enabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  assistantName: string;
  welcomeMessage: string;
  introText: string;
  suggestedPrompts: string[];
  personality: "executive" | "friendly" | "technical";
  language: string;
  provider: "gemini" | "fallback";
  model: "gemini-2.5-flash" | "gemini-2.5-pro" | "gemini-2.0-flash";
  fallbackModel: string;
  temperature: number;
  maxOutputTokens: number;
  timeoutMs: number;
  rateLimitPerHour: number;
  dailyRequestLimit: number;
  launcherPosition: "bottom-right" | "bottom-left";
  launcherSize: "compact" | "standard" | "large";
  windowWidthPx: number;
  windowHeightPx: number;
  showUnreadDot: boolean;
  storeConversations: boolean;
  retentionDays: number;
  updatedAt: string;
}

export interface AiKnowledgeEntry {
  id: string;
  category: AiKnowledgeCategory;
  title: string;
  content: string;
  source: string;
  sourceUrl: string;
  docId: string | null;
  status: "Active" | "Inactive";
  createdAt: string;
  updatedAt: string;
}

export interface AiKnowledgeDocument {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  extractedText: string;
  status: "PendingReview" | "Approved" | "Archived";
  entryId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiSourceCitation {
  id: string;
  type: string;
  title: string;
  url: string;
  excerpt: string;
}

export interface AiConversationRecord {
  id: string;
  sessionKey: string;
  pagePath: string;
  intent: string;
  leadStatus: "None" | "Qualified" | "Submitted" | "Handoff";
  leadRef: string;
  messageCount: number;
  summary: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiConversationMessage {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  intent: string;
  sources: AiSourceCitation[];
  links: Array<{ label: string; href: string }>;
  latencyMs: number;
  providerUsed: string;
  isUnanswered: boolean;
  feedback: number;
  createdAt: string;
}

export interface AiControlCenterOverview {
  totalConversations: number;
  activeConversations: number;
  avgLatencyMs: number;
  requests24h: number;
  geminiCalls24h: number;
  failedRequests24h: number;
  tokens24h: number;
  estimatedCostUsd: number;
  unansweredCount: number;
  leadsGenerated: number;
  topIntents: Array<{ intent: string; count: number }>;
  popularQuestions: Array<{ question: string; count: number; lastAskedAt: string }>;
}


export type PopupLayoutTemplate =
  | "welcome"
  | "image_promo"
  | "full_width"
  | "product_launch"
  | "special_offer"
  | "custom_media"
  | "newsletter"
  | "maintenance"
  | "limited_campaign"
  | "minimal_toast"
  | "two_column";

export type PopupAnimationPreset =
  | "smooth_fade"
  | "scale_in"
  | "slide_up"
  | "slide_side"
  | "soft_blur"
  | "3d_entrance"
  | "minimal_zoom"
  | "none";

export type PopupStatus = "Draft" | "Published" | "Paused" | "Scheduled" | "Archived";

export type PopupVisitorTarget = "all" | "first_time" | "returning";

export type PopupDeviceTarget = "desktop" | "mobile" | "tablet";

export type PopupTriggerType = "delay" | "scroll" | "interaction" | "immediate";

export type PopupFrequencyMode = "once_session" | "once_days" | "always";

export type PopupEventType = "impression" | "cta_primary" | "cta_secondary" | "close" | "conversion";

export type PopupAspectRatio = "16:9" | "4:3" | "1:1" | "3:2" | "auto";

export interface PopupStyleConfig {
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  accentColor: string;
  buttonColor: string;
  buttonTextColor: string;
  headingSize: "md" | "lg" | "xl";
  headingWeight: "600" | "700" | "800";
  textAlign: "left" | "center";
  textPosition: "top" | "bottom" | "left" | "right" | "overlay";
  borderRadiusPx: number;
  paddingPx: number;
  sectionGapPx: number;
}

export interface PopupMediaConfig {
  desktopImageUrl: string;
  mobileImageUrl: string;
  imageAlt: string;
  aspectRatio: PopupAspectRatio;
  imagePosition: "top" | "left" | "right" | "background" | "center";
  imageFit: "cover" | "contain";
  overlayOpacity: number;
}

export interface PopupTargetingConfig {
  visitorType: PopupVisitorTarget;
  devices: PopupDeviceTarget[];
  pagePatterns: string[];
  excludePatterns: string[];
  sectionSelector: string;
  triggerType: PopupTriggerType;
  delaySeconds: number;
  scrollPercent: number;
  frequencyMode: PopupFrequencyMode;
  frequencyDays: number;
}

export interface PopupCampaign {
  id: string;
  name: string;
  status: PopupStatus;
  layout: PopupLayoutTemplate;
  priority: number;
  startAt: string | null;
  expiresAt: string | null;
  badgeText: string;
  heading: string;
  subtitle: string;
  description: string;
  additionalText: string;
  footerText: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  trackingId: string;
  enableNewsletterCapture: boolean;
  animation: PopupAnimationPreset;
  animationDurationMs: number;
  animationIntensity: "subtle" | "balanced" | "bold";
  style: PopupStyleConfig;
  media: PopupMediaConfig;
  targeting: PopupTargetingConfig;
  createdAt: string;
  updatedAt: string;
}

export interface PopupMediaAsset {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  url: string;
  createdAt: string;
}

export interface PopupCampaignMetrics {
  popupId: string;
  name: string;
  status: PopupStatus;
  layout: PopupLayoutTemplate;
  priority: number;
  impressions: number;
  uniqueVisitors: number;
  primaryClicks: number;
  secondaryClicks: number;
  totalClicks: number;
  closes: number;
  conversions: number;
  ctrPct: number;
  conversionRatePct: number;
  byDevice: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
}

export interface PopupAnalyticsSummary {
  totalCampaigns: number;
  activeCampaigns: number;
  totalImpressions: number;
  uniqueVisitors: number;
  totalClicks: number;
  totalConversions: number;
  overallCtrPct: number;
  byCampaign: PopupCampaignMetrics[];
  dailyTrend: Array<{
    date: string;
    impressions: number;
    clicks: number;
    conversions: number;
  }>;
}



