import {
  BlogPost,
  FaqItem,
  KeywordEntry,
  ProductItem,
  ProjectItem,
  SiteConfig,
  TestimonialItem,
} from "@/lib/types";

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  companyName: "Karvion Technologies",
  tagline:
    "Engineering secure, intelligent, and scalable digital solutions for individuals, startups, businesses, and enterprises.",
  domain: "https://www.karviontechnologies.in",
  officialEmail: "admin@karviontechnologies.in",
  whatsappNumber: "",
  businessHours: "Monday – Saturday · 09:30 – 19:00 IST (UTC +5:30) · Global Async Support",
  socialLinks: {
    linkedin: "",
    github: "",
    instagram: "https://www.instagram.com/arjunnn021/",
    x: "https://x.com/ArjunKahar021",
  },
  maintenanceMode: false,
  announcementText: "",
  announcementHref: "/contact/",
  budgetTiers: [
    "Under $1,000 / ₹80,000",
    "$1,000 – $5,000",
    "$5,000 – $15,000",
    "$15,000 – $50,000",
    "$50,000+ (Enterprise)",
    "Hourly / Monthly Retainer",
    "Need Scope Assessment First",
  ],
  googleVerification: "",
  bingVerification: "320CE42DD68E43ED0E321B23B28739B8",
  yandexVerification: "82aecea65538b62d",
};

export const COMPANY_ABOUT = {
  intro:
    "Karvion Technologies is a technology-driven digital solutions company focused on engineering secure, intelligent, and scalable technology solutions.",
  overviewParagraphs: [
    "We work across multiple domains of modern technology, including cybersecurity, software development, artificial intelligence, application engineering, API infrastructure, cloud computing, automation, network engineering, and digital product development.",
    "Our objective is to help individuals, startups, and organizations transform their ideas into reliable digital solutions. From developing custom applications and enterprise software to securing digital infrastructure and integrating intelligent AI systems, we provide technology services that address real-world business challenges.",
    "We believe in innovation, engineering excellence, security, transparency, and continuous technological advancement.",
  ],
  mission:
    "To empower individuals and organizations through innovative, secure, and intelligent technology.",
  vision:
    "To become a trusted global technology partner delivering impactful digital solutions across industries.",
  coreValues: [
    {
      title: "Innovation",
      detail: "Applying modern software, AI, and security engineering to practical business challenges.",
    },
    {
      title: "Technical Excellence",
      detail: "Clean, maintainable codebases designed for longevity, speed, and observability.",
    },
    {
      title: "Security First",
      detail: "Threat modeling, input validation, least privilege, and defensive hardening baked into every build.",
    },
    {
      title: "Transparency",
      detail: "Clear scoping, honest timelines, realistic milestones, and straightforward communication.",
    },
    {
      title: "Reliability",
      detail: "Resilient architectures, automated testing, backups, and predictable operations.",
    },
    {
      title: "Customer Satisfaction",
      detail: "Delivering software that solves genuine operational needs rather than unnecessary complexity.",
    },
    {
      title: "Continuous Learning",
      detail: "Ongoing research across evolving frameworks, LLM tooling, and defensive security.",
    },
    {
      title: "Responsible Engineering",
      detail: "Strict adherence to authorization, privacy, and ethical software & security practices.",
    },
  ],
};

export const FOUNDER_PROFILE = {
  name: "Arjun Kahar",
  role: "Founder & Lead Full-Stack / Cybersecurity Architect",
  location: "India (IST · UTC +5:30)",
  website: "https://www.arjunkaharofficial.in/",
  email: "admin@karviontechnologies.in",
  bio: "Full-Stack Developer, System Architect, and Cybersecurity Practitioner specializing in modern Next.js/TypeScript web platforms, scalable backend APIs, Linux/Docker cloud infrastructure, and OWASP security auditing.",
  philosophy:
    "Code is poetry written in logic. Every system should balance clean architecture, security-first engineering, and effortless user experience.",
  specializations: [
    "React / Next.js & TypeScript",
    "Node.js & Python (FastAPI)",
    "PostgreSQL, Redis & Docker",
    "Cybersecurity & OWASP Auditing",
    "Three.js / WebGL & Motion UI",
    "CI/CD & Linux Server Hardening",
  ],
  socials: {
    portfolio: "https://www.arjunkaharofficial.in/",
    x: "https://x.com/ArjunKahar021",
    instagram: "https://www.instagram.com/arjunnn021/",
  },
};

export const INDUSTRIES_LIST = [
  {
    name: "Startups & Emerging Businesses",
    focus: "MVP engineering, scalable SaaS foundations, technical advisory, and rapid product iteration.",
  },
  {
    name: "E-commerce & Retail",
    focus: "Custom storefronts, inventory integrations, payment API workflows, and storefront security.",
  },
  {
    name: "Education & E-learning",
    focus: "Learning portals, content platforms, assessment engines, and AI study assistants.",
  },
  {
    name: "Healthcare Technology",
    focus: "Patient portals, scheduling systems, and security-conscious application architectures.",
  },
  {
    name: "Financial Technology",
    focus: "Secure API gateways, audit logging, analytical dashboards, and hardened backend services.",
  },
  {
    name: "Gaming & Entertainment",
    focus: "2D/3D games, multiplayer backends, tournament platforms, and game API ecosystems.",
  },
  {
    name: "Media & Digital Content",
    focus: "Publishing platforms, streaming/media delivery workflows, and community automation.",
  },
  {
    name: "Real Estate",
    focus: "Property listing portals, CRM tools, booking workflows, and lead capture automation.",
  },
  {
    name: "Logistics & Transportation",
    focus: "Fleet/tracking dashboards, webhook telemetry, route data integrations, and mobile tools.",
  },
  {
    name: "Travel & Hospitality",
    focus: "Reservation platforms, third-party booking API integrations, and customer support bots.",
  },
  {
    name: "Manufacturing",
    focus: "Inventory & ERP modules, internal operations dashboards, and workflow automation.",
  },
  {
    name: "Professional Services",
    focus: "Corporate websites, client intake portals, document automation, and CRM workflows.",
  },
  {
    name: "Technology Companies",
    focus: "API gateways, developer portals, DevSecOps pipelines, and specialized R&D support.",
  },
  {
    name: "Digital Marketing Agencies",
    focus: "White-label engineering support, high-converting landing architectures, and analytics tooling.",
  },
  {
    name: "SaaS Companies",
    focus: "Multi-tenant architectures, subscription APIs, security audits, and performance optimization.",
  },
  {
    name: "Individual Entrepreneurs",
    focus: "Custom digital products, personal/brand platforms, automation bots, and technical MVPs.",
  },
  {
    name: "Non-profit Organizations",
    focus: "Accessible web portals, donor/membership platforms, and cost-effective cloud deployments.",
  },
  {
    name: "Enterprise Organizations",
    focus: "Legacy modernization, custom internal tooling, API security testing, and infrastructure hardening.",
  },
];

export const SOLUTIONS_FOR_EVERY_NEED = [
  {
    need: "I need a professional business website.",
    summary: "Corporate, brand, and conversion-engineered websites built for speed, SEO, and clarity.",
    targetServiceSlug: "web-development",
    enquiryService: "Website Development",
  },
  {
    need: "I want to build an Android or iOS application.",
    summary: "Native and cross-platform mobile apps backed by resilient APIs and clean UX.",
    targetServiceSlug: "mobile-app-development",
    enquiryService: "Mobile Application Development",
  },
  {
    need: "I need a custom AI chatbot.",
    summary: "Context-aware assistants powered by LLMs and Retrieval-Augmented Generation (RAG).",
    targetServiceSlug: "ai-chatbot-development",
    enquiryService: "AI Chatbot Development",
  },
  {
    need: "I need a custom Telegram or Discord bot.",
    summary: "Custom Telegram & Discord bots for automated storefronts, payments, ticketing, moderation, and API sync.",
    targetServiceSlug: "telegram-bot-development",
    enquiryService: "Custom Telegram Bot Development",
  },
  {
    need: "I want to buy or manage a VPS server.",
    summary: "NVMe Linux VPS selling & provisioning plus automated OS updates, security checking, and backups.",
    targetServiceSlug: "vps-selling-hosting",
    enquiryService: "VPS Selling, Provisioning & Managed Cloud Servers",
  },
  {
    need: "I need a third-party selling or reseller platform.",
    summary: "Authorized third-party digital reselling portals, automated fulfillment APIs, and multi-channel sales bots.",
    targetServiceSlug: "digital-commerce-reselling",
    enquiryService: "Third-Party Reselling, Digital Storefronts & Fulfillment Systems",
  },
  {
    need: "I want to automate my business.",
    summary: "Eliminate manual tasks with custom workflow engines, API webhooks, and bots.",
    targetServiceSlug: "business-automation",
    enquiryService: "Business Automation",
  },
  {
    need: "I need my website security tested.",
    summary: "Authorized web, API, and infrastructure security testing with actionable remediation reports.",
    targetServiceSlug: "web-application-security",
    enquiryService: "Web Application Security Testing",
  },
  {
    need: "I need an API developed.",
    summary: "REST APIs, gateways, authentication, rate limiting, and developer portals.",
    targetServiceSlug: "api-development",
    enquiryService: "API Development",
  },
  {
    need: "I want to build a SaaS product.",
    summary: "End-to-end SaaS architecture, multi-tenant data design, billing readiness, and UI.",
    targetServiceSlug: "saas-development",
    enquiryService: "SaaS Development",
  },
  {
    need: "I need a custom software solution.",
    summary: "Tailored CRM, ERP, inventory, billing, and internal management systems.",
    targetServiceSlug: "custom-software-development",
    enquiryService: "Custom Software Development",
  },
  {
    need: "My server is experiencing technical problems.",
    summary: "Linux diagnostics, Nginx tuning, database troubleshooting, and stability recovery.",
    targetServiceSlug: "linux-server-administration",
    enquiryService: "Linux Server Administration",
  },
  {
    need: "I need secure hosting infrastructure.",
    summary: "Cloud/VPS setup, firewall hardening, Cloudflare protection, CI/CD, and automated backups.",
    targetServiceSlug: "cloud-computing",
    enquiryService: "Cloud Infrastructure",
  },
  {
    need: "I want to develop a game.",
    summary: "2D/3D mobile and PC games, multiplayer backends, APIs, and tournament platforms.",
    targetServiceSlug: "game-development",
    enquiryService: "Game Development",
  },
  {
    need: "I need a legacy application analyzed.",
    summary: "Authorized reverse engineering, protocol/file-format analysis, and migration research.",
    targetServiceSlug: "reverse-engineering",
    enquiryService: "Reverse Engineering & Research",
  },
  {
    need: "I need an existing platform upgraded.",
    summary: "Legacy modernization, database optimization, UI refresh, and security hardening.",
    targetServiceSlug: "software-development",
    enquiryService: "Legacy Application Modernization",
  },
  {
    need: "I need a technical development partner.",
    summary: "Ongoing consulting, dedicated engineering capacity, and architectural guidance.",
    targetServiceSlug: "technology-consulting",
    enquiryService: "Technology Consulting",
  },
];

export const DELIVERY_PROCESS_STEPS = [
  {
    step: "01",
    title: "Initial Discussion",
    description:
      "Understand the client's requirements, business goals, budget parameters, timeline expectations, and authorization scope.",
  },
  {
    step: "02",
    title: "Requirement Analysis",
    description:
      "Analyze technical scope, architectural complexity, feasibility, security considerations, and required engineering resources.",
  },
  {
    step: "03",
    title: "Proposal & Planning",
    description:
      "Prepare a clear proposal covering milestones, deliverables, estimated timeline, engagement model, and transparent pricing.",
  },
  {
    step: "04",
    title: "Development & Execution",
    description:
      "Execute the engagement using appropriate modern technologies, version control, code reviews, and security-conscious engineering.",
  },
  {
    step: "05",
    title: "Testing & Quality Assurance",
    description:
      "Verify functionality, edge cases, performance, cross-device compatibility, security hygiene, and operational reliability.",
  },
  {
    step: "06",
    title: "Delivery & Deployment",
    description:
      "Deliver completed source code, documentation, or security reports and deploy to production environments where included in scope.",
  },
  {
    step: "07",
    title: "Support & Maintenance",
    description:
      "Provide ongoing post-delivery assistance, updates, monitoring, and enhancements according to the agreed support plan.",
  },
];

export const WHY_CHOOSE_POINTS = [
  {
    title: "Multi-Domain Technical Capabilities",
    description:
      "Software engineering, cybersecurity, AI systems, APIs, cloud/DevOps, and automation unified under one roof.",
  },
  {
    title: "Customized, Project-Specific Solutions",
    description:
      "Architectures tailored to your actual workflow, scale, and constraints rather than one-size-fits-all templates.",
  },
  {
    title: "Security-Conscious Engineering",
    description:
      "Validation, authentication hardening, least privilege, and secure transport treated as core engineering defaults.",
  },
  {
    title: "Scalable Modern Technology Stack",
    description:
      "Maintainable TypeScript, React, Next.js, Node.js, Python, PostgreSQL, Redis, and containerized cloud deployments.",
  },
  {
    title: "Transparent Communication",
    description:
      "Honest feasibility feedback, clear documentation, and milestone visibility throughout every phase.",
  },
  {
    title: "Flexible Engagement Models",
    description:
      "Fixed-price scopes, hourly engineering, dedicated capacity, monthly retainers, and focused consultations.",
  },
];

export const ENGAGEMENT_MODELS = [
  {
    name: "Fixed-Price Projects",
    bestFor: "Well-defined websites, MVPs, APIs, and scoped deliverables",
    description:
      "A clearly documented scope of work, milestone schedule, defined deliverables, and an agreed total project quotation.",
  },
  {
    name: "Hourly Development",
    bestFor: "Incremental enhancements, debugging, audits, and flexible tasks",
    description:
      "Technical engineering, troubleshooting, or advisory services billed transparently according to agreed working hours.",
  },
  {
    name: "Dedicated Development",
    bestFor: "Startups and teams shipping continuous product roadmaps",
    description:
      "Dedicated engineering allocation focused on your software, API, or platform roadmap over an agreed period.",
  },
  {
    name: "Monthly Retainers",
    bestFor: "Ongoing maintenance, DevOps, security reviews, and continuous support",
    description:
      "Recurring monthly allocation for updates, monitoring, backups, security checks, and priority engineering response.",
  },
  {
    name: "Technical Consultation",
    bestFor: "Architecture planning, stack selection, and security assessments",
    description:
      "Structured advisory sessions to evaluate feasibility, review existing systems, or plan a technical roadmap.",
  },
  {
    name: "Enterprise Engagement",
    bestFor: "Multi-system integrations, custom security programs, and larger organizations",
    description:
      "Tailored commercial agreements, NDA/SoW governance, multi-phase roadmaps, and dedicated support terms.",
  },
];

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    slug: "karvion-api-manager",
    name: "Karvion API Manager",
    tagline: "Unified API gateway, key management, quotas, analytics, and developer portal architecture.",
    status: "In Development",
    overview:
      "Karvion API Manager is an API infrastructure platform being engineered to simplify API key issuance, per-client rate limiting, usage telemetry, and self-service developer onboarding.",
    problemSolved:
      "Engineering teams launching monetized or partner-facing APIs often rebuild authentication, quota enforcement, usage logs, and documentation portals from scratch.",
    capabilities: [
      "Scoped API key provisioning and rotation",
      "Sliding-window and token-bucket rate limiting",
      "Per-plan quota tracking and usage telemetry",
      "Developer portal & interactive endpoint docs",
    ],
    features: [
      "Multi-tenant project isolation",
      "Request latency and status-code analytics",
      "Webhook event delivery logs",
      "Role-based admin controls",
    ],
    intendedUsers: [
      "SaaS engineering teams",
      "API-first startups",
      "B2B data & integration providers",
    ],
    techStack: ["TypeScript", "Next.js", "Node.js", "PostgreSQL", "Redis", "Docker"],
    docsPath: "/docs/",
    seoTitle: "Karvion API Manager | API Gateway & Key Management Platform",
    seoDescription:
      "Explore Karvion API Manager (In Development) — API gateway, access control, key management, quotas, and developer analytics by Karvion Technologies.",
    isPublished: true,
  },
  {
    slug: "karvion-security-intelligence",
    name: "Karvion Security Intelligence",
    tagline: "Structured vulnerability tracking, posture reporting, and remediation workflow concept.",
    status: "Coming Soon",
    overview:
      "Karvion Security Intelligence is a planned defensive security workspace designed to organize authorized security assessment findings, configuration checks, and remediation tracking for engineering teams.",
    problemSolved:
      "Static PDF security audit reports quickly go stale when vulnerabilities are patched across sprints without centralized re-verification tracking.",
    capabilities: [
      "Structured finding lifecycle (Open, In Remediation, Verified Fixed)",
      "Severity classification & OWASP mapping",
      "Header, TLS, and configuration posture checks",
      "Executive and developer-friendly reporting views",
    ],
    features: [
      "Audit history timelines",
      "Remediation verification checklists",
      "Role-scoped stakeholder access",
    ],
    intendedUsers: [
      "Security-conscious startups",
      "DevSecOps teams",
      "Clients undergoing periodic assessments",
    ],
    techStack: ["TypeScript", "PostgreSQL", "Redis", "Python", "Docker"],
    seoTitle: "Karvion Security Intelligence | Vulnerability Platform",
    seoDescription:
      "Karvion Security Intelligence (Coming Soon) — a structured security posture and vulnerability remediation tracking platform from Karvion Technologies.",
    isPublished: true,
  },
  {
    slug: "karvion-ai-studio",
    name: "Karvion AI Studio",
    tagline: "Business workflow automation, citation-grounded RAG knowledge bases, and multi-LLM integration workspace.",
    status: "In Development",
    overview:
      "Karvion AI Studio is our engineering platform initiative for connecting enterprise documents, internal knowledge bases, support workflows, and business APIs with modern LLM providers (OpenAI, Gemini, Claude) through auditable, guardrailed Retrieval-Augmented Generation (RAG) pipelines.",
    problemSolved:
      "Businesses adopting generative AI frequently struggle with prompt sprawl, ungrounded hallucinations that invent facts, missing tenant access controls, and lack of seamless fallback to human engineering or support teams when confidence drops.",
    capabilities: [
      "Multi-provider LLM routing with fallback policies (OpenAI, Gemini, Claude)",
      "Semantic document chunking, metadata filtering, and pgvector RAG knowledge indexing",
      "Strict tool-calling schema validation and citation-backed answer generation",
      "Confidence-threshold human-handoff escalation into ticketing and CRM pipelines",
      "Prompt version tracking, token budgeting, and per-workflow cost visibility",
    ],
    features: [
      "Source-cited document retrieval with tenant/role permission boundaries",
      "Signed webhook triggers into CRMs, Telegram/Discord bots, and support desks",
      "Configurable safety guardrails, PII redaction hooks, and output schema checks",
      "Evaluation harness for comparing prompt and model accuracy before rollout",
    ],
    intendedUsers: [
      "Customer support & service operations",
      "Knowledge-intensive SaaS teams",
      "Internal engineering & operations teams",
      "Businesses automating document triage",
    ],
    techStack: ["Python", "FastAPI", "TypeScript", "PostgreSQL", "pgvector", "Redis", "Docker"],
    docsPath: "/docs/",
    seoTitle: "Karvion AI Studio | Business AI & RAG Automation Platform",
    seoDescription:
      "Karvion AI Studio (In Development) — multi-model LLM integration, RAG knowledge bases, and workflow automation by Karvion Technologies.",
    isPublished: true,
  },
  {
    slug: "karvion-network-intelligence",
    name: "Karvion Network Intelligence",
    tagline: "Server connectivity diagnostics, latency telemetry, and infrastructure health visibility.",
    status: "Coming Soon",
    overview:
      "Karvion Network Intelligence is a planned diagnostics and monitoring toolset focused on uptime checks, DNS verification, TLS expiry alerts, and edge latency visibility for distributed deployments.",
    problemSolved:
      "Teams running multi-region VPS and cloud services need unified visibility into DNS drift, certificate expiration, and endpoint latency.",
    capabilities: [
      "HTTP/TCP endpoint health probing",
      "DNS & TLS certificate monitoring",
      "Latency trend diagnostics",
      "Alert dispatch via email, Telegram, or webhooks",
    ],
    features: [
      "Configurable check intervals",
      "Incident timeline logs",
      "Public/private status snapshots",
    ],
    intendedUsers: [
      "Linux system administrators",
      "DevOps teams",
      "SaaS & API operators",
    ],
    techStack: ["Go", "Node.js", "PostgreSQL", "Redis", "Docker"],
    seoTitle: "Karvion Network Intelligence | Network Diagnostics",
    seoDescription:
      "Karvion Network Intelligence (Coming Soon) — network diagnostics, endpoint monitoring, and infrastructure telemetry by Karvion Technologies.",
    isPublished: true,
  },
  {
    slug: "karvion-developer-tools",
    name: "Karvion Developer Tools",
    tagline: "Practical browser-native and diagnostic utilities for API testing, security headers, SEO verification, and DevOps.",
    status: "Beta",
    overview:
      "Karvion Developer Tools is a growing suite of lightweight, zero-cost engineering utilities—including live HTTP security header auditing, DNS diagnostics, JWT & JSON inspectors, SHA-256/CIDR calculators, and technical SEO metadata validators—designed to run cleanly without ad clutter or unnecessary data collection.",
    problemSolved:
      "Developers, DevOps engineers, and security teams regularly need fast, trustworthy diagnostic helpers when validating TLS/CSP response headers, inspecting API payloads, auditing canonical/robots rules, or hardening Ubuntu and Docker deployments.",
    capabilities: [
      "Live HTTP security header & redirect-chain inspection (HSTS, CSP, X-Frame-Options, Referrer-Policy)",
      "Browser-local JWT decoding, JSON formatting, Base64 conversion, and SHA-256 hashing",
      "Technical SEO SERP preview, XML sitemap validation, and JSON-LD schema generation",
      "CIDR subnet calculation, DNS lookup diagnostics, and Linux/Docker hardening checklists",
    ],
    features: [
      "Instant browser-native execution with SSRF-protected server probes where needed",
      "Zero tracking clutter and transparent open engineering checklists",
      "Directly accessible via our live Free Dev Tools and Free SEO Tools hubs",
      "Aligned with OWASP HTTP header and Google technical SEO standards",
    ],
    intendedUsers: [
      "Full-stack & backend developers",
      "Application security engineers",
      "Technical SEO & web performance teams",
      "Linux & DevOps practitioners",
    ],
    techStack: ["TypeScript", "Next.js", "Tailwind CSS", "Web Crypto API", "Node.js"],
    docsPath: "/docs/",
    seoTitle: "Karvion Developer Tools | Engineering & Security Utilities",
    seoDescription:
      "Explore Karvion Developer Tools (Beta) — practical engineering utilities, security checklists, and API helpers by Karvion Technologies.",
    isPublished: true,
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    slug: "api-management-platform",
    title: "API Management & Gateway Architecture",
    subtitle: "Rate-limited API gateway, key lifecycle, and usage telemetry system",
    category: "API Development",
    designation: "Internal Product R&D",
    status: "In Development",
    description:
      "A modular API gateway and developer management architecture engineered to handle API key issuance, sliding-window Redis rate limiting, quota enforcement, and request observability.",
    problemStatement:
      "Growing API platforms require reliable authentication, abuse throttling, and per-key analytics without adding heavy proxy overhead.",
    solutionProvided:
      "Designed a TypeScript and Redis-backed gateway layer with scoped bearer keys, configurable rate-limit tiers, and structured PostgreSQL usage aggregation.",
    features: [
      "Scoped API key generation with hashed storage",
      "Per-tier Redis rate limiting and quota tracking",
      "Structured request audit logging",
      "Admin inspection and key revocation controls",
    ],
    technologies: ["TypeScript", "Node.js", "PostgreSQL", "Redis", "Docker", "Nginx"],
    imageUrl: "/images/projects/api-gateway.svg",
    caseStudySections: [
      {
        heading: "Architecture Overview",
        body: "API keys are hashed at rest using cryptographic digests and cached in Redis with short TTLs so valid requests authenticate in sub-millisecond lookups while revoked keys are rejected promptly.",
      },
      {
        heading: "Security & Abuse Mitigation",
        body: "Implements per-IP and per-key sliding windows, strict payload size bounds, and standardized error responses that avoid leaking stack internals.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "telegram-automation-systems",
    title: "Telegram Business & Ops Automation Systems",
    subtitle: "Webhook-driven Telegram bots for notifications, intake workflows, and admin commands",
    category: "Automation",
    designation: "Verified Engineering Build",
    status: "Active",
    description:
      "Production Telegram bot architectures connecting external REST APIs, scheduled background tasks, role-restricted admin commands, and structured operational alerts.",
    problemStatement:
      "Teams and operators often miss critical system events or spend hours manually triaging repetitive requests across fragmented dashboards.",
    solutionProvided:
      "Engineered modular webhook bots with command routing, role-based Telegram user ID allowlists, PostgreSQL state persistence, and resilient retry queues.",
    features: [
      "Verified webhook signature & user-ID authorization",
      "Interactive inline keyboard workflows",
      "Scheduled digests and real-time webhook notifications",
      "Rate-limited API integrations with clean error recovery",
    ],
    technologies: ["Node.js", "Python", "Telegram Bot API", "PostgreSQL", "Redis"],
    imageUrl: "/images/projects/telegram-automation.svg",
    caseStudySections: [
      {
        heading: "Reliability Engineering",
        body: "Webhook handlers acknowledge updates immediately and offload external API calls to queued workers with exponential backoff so transient upstream timeouts never drop user commands.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "ai-api-integration-workflows",
    title: "RAG & Multi-LLM Business Integration Pipeline",
    subtitle: "Document-grounded AI assistant and automated enquiry triage architecture",
    category: "AI Engineering",
    designation: "Verified Engineering Build",
    status: "Active",
    description:
      "An AI engineering integration connecting OpenAI, Gemini, and Claude APIs with curated knowledge bases, structured JSON outputs, and human-escalation fallbacks.",
    problemStatement:
      "Generic AI chat widgets frequently hallucinate policies or pricing when disconnected from verified company knowledge.",
    solutionProvided:
      "Built a Retrieval-Augmented Generation pipeline that chunks verified documentation, restricts responses to grounded context, and routes uncertain queries directly to human support.",
    features: [
      "Multi-provider LLM abstraction layer",
      "Vector-indexed document retrieval with source attribution",
      "Schema-validated structured classification outputs",
      "Mandatory human handoff fallback",
    ],
    technologies: ["Python", "FastAPI", "TypeScript", "OpenAI API", "Gemini API", "PostgreSQL"],
    imageUrl: "/images/projects/ai-pipeline.svg",
    caseStudySections: [
      {
        heading: "Grounded Response Design",
        body: "Retrieval thresholds ensure the assistant declines unsupported claims rather than guessing, preserving accuracy for business and technical documentation.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "vps-infrastructure-deployment",
    title: "Hardened Ubuntu VPS & CI/CD Stack",
    subtitle: "Dockerized deployment, Nginx reverse proxy, Cloudflare SSL, and automated backups",
    category: "Cloud & Infrastructure",
    designation: "Verified Engineering Build",
    status: "Deployed",
    description:
      "A standardized production hosting blueprint for full-stack web applications and APIs running on Ubuntu VPS with containerized services, strict firewall rules, and GitHub Actions pipelines.",
    problemStatement:
      "Ad-hoc manual server setups frequently suffer from exposed database ports, expired certificates, downtime during deploys, and missing backups.",
    solutionProvided:
      "Configured UFW/SSH key-only hardening, Docker Compose internal networks, Nginx TLS termination behind Cloudflare, automated pg_dump backups, and zero-downtime GitHub Actions builds.",
    features: [
      "Private Docker networking isolating PostgreSQL and Redis",
      "Nginx security headers and rate-limit zones",
      "GitHub Actions automated build and health-checked deploy",
      "Scheduled encrypted off-site database backups",
    ],
    technologies: ["Ubuntu Linux", "Docker", "Nginx", "Cloudflare", "GitHub Actions", "PostgreSQL"],
    imageUrl: "/images/projects/cloud-devops.svg",
    caseStudySections: [
      {
        heading: "Security & Uptime Practices",
        body: "SSH password authentication is disabled, only HTTP/HTTPS ports are exposed through Nginx, and container health checks gate rollouts before traffic shifts.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "custom-corporate-web-platforms",
    title: "Enterprise Web & Conversion Platforms",
    subtitle: "High-performance Next.js & TypeScript business platforms engineered for SEO & leads",
    category: "Web Development",
    designation: "Verified Engineering Build",
    status: "Deployed",
    description:
      "Server-rendered corporate web applications combining editorial dark-mode UI systems, technical SEO architecture, structured data, and database-backed enquiry CRMs.",
    problemStatement:
      "Client-only template websites often suffer from slow Largest Contentful Paint, thin SEO structure, and disconnected contact forms.",
    solutionProvided:
      "Architected full-stack Next.js App Router platforms with SSR metadata, dynamic XML sitemaps, strict server-side Zod validation, and integrated admin CMS dashboards.",
    features: [
      "Server-rendered SEO routes and JSON-LD schema",
      "Database-backed enquiry tracking & email alerts",
      "WCAG-compliant accessible modals and keyboard navigation",
      "Admin CMS for zero-code content updates",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    imageUrl: "/images/projects/web-platform.svg",
    caseStudySections: [
      {
        heading: "SEO & Conversion Alignment",
        body: "Each service page pairs technical depth with structured deliverables and pre-selected enquiry pathways, improving clarity for both search crawlers and prospective buyers.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "vps-patching-and-security-pipeline",
    title: "Automated VPS Hardening, Updates & Security Checking Stack",
    subtitle: "SSH/UFW/Fail2ban baseline, unattended CVE patching, and scheduled posture checks",
    category: "Cloud & Infrastructure",
    designation: "Verified Engineering Build",
    status: "Active",
    description:
      "An automated Linux VPS governance workflow combining SSH key-only access, UFW/nftables firewall enforcement, Fail2ban intrusion bans, unattended security patching, and scheduled port/TLS/header verification.",
    problemStatement:
      "Production VPS instances frequently accumulate unpatched OS CVEs, stale Docker images, and silent firewall/TLS configuration drift.",
    solutionProvided:
      "Built a reproducible provisioning and security-checking script suite with automatic CVE patching windows, container image vulnerability checks, and alert hooks on anomalous open ports or expiring certificates.",
    features: [
      "SSH root-login disable & key-only policy verification",
      "UFW/nftables + Fail2ban automated brute-force defense",
      "Unattended CVE patch automation with staged reboot windows",
      "Scheduled TLS expiry, port surface & Nginx security header checks",
    ],
    technologies: ["Ubuntu Linux", "UFW / nftables", "Fail2ban", "Docker", "Nginx", "Certbot"],
    imageUrl: "/images/projects/vps-patching-security.svg",
    caseStudySections: [
      {
        heading: "Continuous Update & Security Checking Workflow",
        body: "Security updates are staged and verified against container health checks so critical OpenSSL/kernel patches apply promptly without blind service downtime.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
  {
    slug: "cloud-ha-backup-and-disaster-recovery",
    title: "Encrypted Cloud Backup & High-Availability Failover Architecture",
    subtitle: "Off-site Restic/pg_dump snapshots, health checks, and zero-downtime Nginx rollouts",
    category: "Cloud & Infrastructure",
    designation: "Verified Engineering Build",
    status: "Deployed",
    description:
      "A high-availability VPS and cloud storage architecture automating encrypted PostgreSQL & volume snapshots, off-site replication, CPU/RAM/disk monitoring, and zero-downtime blue/green deployments.",
    problemStatement:
      "Single-server deployments without verified off-site backups or resource alerts face prolonged outages during disk failures or bad releases.",
    solutionProvided:
      "Engineered encrypted Restic and pg_dump snapshot pipelines to off-site S3-compatible vaults with periodic restore drills, paired with Docker health checks and Nginx upstream switching.",
    features: [
      "Encrypted daily PostgreSQL + app volume snapshots",
      "Off-site replication with integrity checksum verification",
      "Real-time CPU, RAM, disk & HTTP endpoint telemetry",
      "Instant previous-image rollback on failed health checks",
    ],
    technologies: ["PostgreSQL", "Restic", "Docker", "Nginx", "Cloudflare", "S3 / R2"],
    imageUrl: "/images/projects/ha-backup-cluster.svg",
    caseStudySections: [
      {
        heading: "Restore-First Reliability",
        body: "Backup pipelines verify restore integrity in ephemeral containers rather than assuming snapshot files are usable.",
      },
    ],
    isFeatured: true,
    isPublished: true,
  },
];

export const VPS_CLOUD_SKILLS = [
  { name: "VPS Provisioning & Cloud Selling", category: "Hosting & Provisioning", level: 94, detail: "Custom-sized NVMe Linux VPS sales, multi-region deployment, root SSH setup, and reseller provisioning." },
  { name: "Ubuntu / Debian Linux", category: "OS & Hardening", level: 95, detail: "Server provisioning, systemd, sysctl kernel tuning, and non-root privilege isolation." },
  { name: "VPS Patch & Update Lifecycle", category: "Updates & Maintenance", level: 92, detail: "Unattended security upgrades, staged dependency updates, and safe kernel/container rollbacks." },
  { name: "Server Security Checking", category: "Security & Auditing", level: 90, detail: "Open-port auditing, SSH/PAM hardening, Fail2ban jails, Lynis/CVE checks, and header verification." },
  { name: "UFW / nftables / Cloudflare WAF", category: "Firewall & Edge", level: 92, detail: "Strict ingress filtering, DDoS rate-limiting, origin IP protection, and DNS/TLS management." },
  { name: "Docker & Container Isolation", category: "Containers", level: 90, detail: "Multi-stage Dockerfiles, private bridge networks, resource limits, and health-checked rollouts." },
  { name: "Nginx & Caddy Reverse Proxies", category: "Web Tier", level: 92, detail: "TLS 1.3 termination, HTTP/2, gzip/brotli compression, upstream failover, and rate-limit zones." },
  { name: "Encrypted Off-Site Backups", category: "Disaster Recovery", level: 90, detail: "Automated pg_dump + Restic snapshots to off-site object storage with restore verification drills." },
  { name: "Monitoring, Logs & Alerting", category: "Observability", level: 88, detail: "CPU/RAM/disk thresholds, uptime probing, log rotation, and instant incident alerts." },
  { name: "GitHub Actions CI/CD", category: "Automation", level: 88, detail: "Automated typecheck, build, image tagging, and zero-downtime VPS deployment workflows." },
];

export const BLOG_CATEGORIES = [
  "Cybersecurity",
  "Ethical Hacking",
  "Network Security",
  "AI Engineering",
  "Machine Learning",
  "Software Development",
  "Web Development",
  "Mobile Development",
  "API Development",
  "SaaS Engineering",
  "Game Development",
  "Reverse Engineering",
  "Cloud Computing",
  "Linux Administration",
  "DevOps",
  "Automation",
  "Developer Tutorials",
  "Technology Research",
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    slug: "what-is-penetration-testing-authorized-security-guide",
    title: "What Is Penetration Testing? Scope, Authorization & Remediation Explained",
    subtitle:
      "A practical engineering guide to how organizations scope, authorize, execute, and remediate web, API, and infrastructure penetration tests.",
    excerpt:
      "Understand the difference between automated vulnerability scans and manual penetration testing, why written authorization is mandatory, and how teams remediate findings effectively.",
    category: "Cybersecurity",
    contentType: "Technical Guide",
    tags: ["Penetration Testing", "OWASP", "Authorization", "AppSec", "API Security"],
    authorName: "Karvion Security Engineering Team",
    authorRole: "Cybersecurity & AppSec Practice",
    readingTime: "8 min read",
    publishedAt: "2026-11-15",
    updatedAt: "2026-12-17",
    status: "Published",
    isFeatured: true,
    relatedServiceSlugs: ["penetration-testing", "web-application-security", "api-security", "vulnerability-assessment", "ethical-hacking"],
    seoTitle: "What Is Penetration Testing? Business Guide | Karvion",
    seoDescription:
      "Learn how authorized penetration testing works, how scope and rules of engagement are defined, and how teams prioritize remediation.",
    sections: [
      {
        heading: "Penetration Testing vs. Automated Vulnerability Scanning",
        paragraphs: [
          "Automated scanners are useful for flagging known software versions, missing HTTP headers, TLS cipher warnings, or obvious misconfigurations. However, automated scanners rarely understand application business logic—such as whether an authenticated user in Tenant A can modify or export a record belonging to Tenant B, or whether a multi-step checkout or webhook workflow can be abused out of order.",
          "Manual penetration testing combines structured reconnaissance, protocol and token inspection, and targeted business-logic verification to identify exploitable authorization flaws (such as BOLA/IDOR), privilege-escalation paths, chaining weaknesses, and subtle API exposure.",
        ],
      },
      {
        heading: "Why Written Authorization and Scope Come First",
        paragraphs: [
          "Legitimate security testing never starts without explicit written authorization from the asset owner. Before a single active probe is sent, both parties sign a formal Rules of Engagement (RoE) document defining exact in-scope domains, API base URLs, IP ranges, approved testing windows, excluded destructive actions (such as volumetric denial-of-service or third-party SaaS endpoints), and emergency escalation contacts.",
          "Whenever possible, teams also decide upfront whether testing targets a production-equivalent staging environment with synthetic test accounts or a carefully bounded production window with dedicated test tenants so real customer data remains protected.",
        ],
      },
      {
        heading: "Black-Box, Gray-Box, and White-Box Testing Approaches",
        paragraphs: [
          "In black-box testing, assessors examine externally exposed interfaces with minimal internal knowledge to simulate an unauthenticated external attacker. Gray-box testing—typically the highest-ROI option for SaaS and API products—provides standard user and admin test credentials, OpenAPI specifications, and architecture notes so engineers spend time auditing deep authorization boundaries instead of guessing URLs.",
          "White-box (or source-assisted) assessments combine live dynamic testing with targeted code and configuration review to uncover hard-to-spot cryptographic, deserialization, SSRF, or database-query flaws.",
        ],
      },
      {
        heading: "Core Web, API, and Infrastructure Assessment Phases",
        paragraphs: [
          "Following frameworks such as the OWASP Web Security Testing Guide (WSTG) and OWASP API Security Top 10, an engagement evaluates authentication and MFA resilience, session cookie and JWT handling, role-based access control (RBAC), input validation and injection vectors, file-upload magic-byte verification, rate limiting, and exposed VPS/cloud ports.",
          "Each verified issue is documented with exact HTTP request/response reproduction steps, affected endpoints, and realistic business-impact context—eliminating the noisy false positives common in raw scanner exports.",
        ],
      },
      {
        heading: "From Findings to Verified Remediation",
        paragraphs: [
          "A security assessment only creates lasting value when developers can reproduce and eliminate the root cause cleanly. Every finding should include concrete code or configuration remediation guidance—such as parameterized queries, strict server-side ownership checks, CSP/HSTS tightening, or private Docker database binding.",
          "Once engineering patches are deployed, targeted verification re-testing confirms each reported vulnerability is closed without introducing regressions, culminating in an updated remediation status summary.",
        ],
      },
    ],
    faqs: [
      {
        q: "Do we need written permission before testing a staging or production app?",
        a: "Yes. Karvion Technologies requires signed authorization specifying target URLs, infrastructure ownership, and testing constraints before any active security testing begins.",
      },
      {
        q: "How should engineering teams prepare before a penetration test?",
        a: "Confirm asset ownership, list all in-scope domains and API endpoints, provision isolated test accounts across each user role (e.g., standard user, manager, admin), and share recent architecture or OpenAPI documentation.",
      },
      {
        q: "Is remediation re-testing included after fixes are deployed?",
        a: "Yes. After your team patches the identified findings, we perform targeted verification re-testing on those endpoints and update the final assessment report.",
      },
    ],
  },
  {
    slug: "designing-secure-rest-apis-rate-limiting-auth",
    title: "Designing Secure REST APIs: Authentication, Rate Limiting & Validation",
    subtitle:
      "Foundational engineering patterns for protecting production JSON APIs against abuse, broken object access, and credential leakage.",
    excerpt:
      "Practical backend architecture practices for API keys, JWT/session hygiene, schema validation, and Redis-backed rate limiting.",
    category: "API Development",
    contentType: "Technical Guide",
    tags: ["REST API", "API Security", "Rate Limiting", "Backend"],
    authorName: "Karvion Systems Engineering Team",
    authorRole: "API & Backend Architecture",
    readingTime: "7 min read",
    publishedAt: "2026-11-20",
    updatedAt: "2026-12-02",
    status: "Published",
    isFeatured: true,
    relatedServiceSlugs: ["api-development", "api-security", "api-integration", "database-development"],
    seoTitle: "Designing Secure REST APIs: Auth & Limits | Karvion",
    seoDescription:
      "Learn practical REST API security architecture: strict input schemas, object-level authorization, hashed API keys, and Redis rate limiting.",
    sections: [
      {
        heading: "Validate Every Input at the Boundary",
        paragraphs: [
          "Never rely on client-side form checks to protect API endpoints. Parse every request body, query parameter, and header through strict server-side schemas (such as Zod or Pydantic) that reject unexpected fields and coerce types explicitly.",
        ],
      },
      {
        heading: "Enforce Object-Level Authorization",
        paragraphs: [
          "Broken Object Level Authorization (BOLA) remains one of the most common API vulnerabilities. Checking that a user is logged in is not enough—every database query must verify that the authenticated principal owns or has role permission for the requested resource ID.",
        ],
      },
      {
        heading: "Protect Availability with Layered Rate Limiting",
        paragraphs: [
          "Apply both edge throttling (Nginx/Cloudflare) and application-level Redis sliding windows keyed by IP and API token, especially on authentication, file upload, and enquiry routes.",
        ],
      },
    ],
  },
  {
    slug: "retrieval-augmented-generation-rag-for-business-apps",
    title: "Building Grounded Business AI Applications with Retrieval-Augmented Generation",
    subtitle:
      "How RAG architectures reduce hallucinations and keep enterprise knowledge bases accurate and auditable.",
    excerpt:
      "When to use LLM APIs with RAG instead of fine-tuning, how chunking and citations work, and why human fallback matters.",
    category: "AI Engineering",
    contentType: "Tutorial",
    tags: ["RAG", "LLM Integration", "AI Agents", "Python"],
    authorName: "Karvion AI Engineering Team",
    authorRole: "Applied AI & Automation",
    readingTime: "6 min read",
    publishedAt: "2026-11-26",
    updatedAt: "2026-12-04",
    status: "Published",
    isFeatured: true,
    relatedServiceSlugs: ["ai-development", "ai-chatbot-development", "ai-agent-development"],
    seoTitle: "RAG Architecture for Business AI | Karvion Technologies",
    seoDescription:
      "Understand Retrieval-Augmented Generation (RAG) for business AI assistants, grounded citations, and multi-model API integration.",
    sections: [
      {
        heading: "Why Raw LLM Prompts Fall Short for Company Data",
        paragraphs: [
          "Foundation models do not inherently know your internal documentation, current service offerings, or live ticket statuses. Without grounded retrieval, models either refuse or invent plausible-sounding inaccuracies.",
        ],
      },
      {
        heading: "The Core RAG Pipeline",
        paragraphs: [
          "Documents are cleaned, split into semantic chunks, embedded into vector storage alongside metadata filters (tenant, access role, publish status), retrieved per query, and injected as cited context into OpenAI, Gemini, or Claude API calls.",
        ],
      },
      {
        heading: "Design for Escalation",
        paragraphs: [
          "Production customer-facing assistants should always surface confidence boundaries and provide a seamless path to submit an enquiry or reach a human engineer when a query falls outside verified documentation.",
        ],
      },
    ],
  },
  {
    slug: "deploying-secure-nextjs-apps-ubuntu-vps-docker-nginx",
    title: "Deploying Production Web Apps on Ubuntu VPS with Docker, Nginx & Cloudflare",
    subtitle:
      "A practical infrastructure checklist covering private container networks, TLS, security headers, and automated backups.",
    excerpt:
      "How to structure a reliable, cost-predictable VPS deployment with isolated databases, reverse-proxy hardening, and CI/CD pipelines.",
    category: "DevOps",
    contentType: "Tutorial",
    tags: ["Ubuntu VPS", "Docker", "Nginx", "DevOps"],
    authorName: "Karvion Cloud & DevOps Team",
    authorRole: "Cloud Infrastructure & Linux",
    readingTime: "8 min read",
    publishedAt: "2026-12-02",
    updatedAt: "2026-12-17",
    status: "Published",
    isFeatured: false,
    relatedServiceSlugs: ["cloud-computing", "devops", "linux-server-administration", "vps-management", "vps-selling-hosting"],
    seoTitle: "Deploy Web Apps on Ubuntu VPS with Docker | Karvion",
    seoDescription:
      "Step-by-step architecture for hosting Next.js and Node.js applications on Ubuntu VPS using Docker, Nginx reverse proxy, and Cloudflare.",
    sections: [
      {
        heading: "Keep Databases Off the Public Internet",
        paragraphs: [
          "Bind PostgreSQL, MongoDB, and Redis exclusively to internal Docker bridge networks or localhost. Publicly binding port 5432, 27017, or 6379 invites continuous automated credential stuffing and scanning.",
          "Configure UFW or nftables with a default-deny incoming policy, allowing only SSH (key-only on a hardened port or private VPN) plus HTTP/HTTPS traffic from your edge proxy.",
        ],
      },
      {
        heading: "Harden Nginx and Enforce Security Headers",
        paragraphs: [
          "Configure Nginx to terminate TLS strictly using Cloudflare Origin certificates or Let's Encrypt TLS 1.3, set explicit `client_max_body_size` bounds, disable `server_tokens`, and enforce HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and Content-Security-Policy headers.",
        ],
      },
      {
        heading: "Zero-Downtime Container Rollouts & Health Checks",
        paragraphs: [
          "Define lightweight `/api/health/` readiness endpoints in every Next.js or Node.js container so Docker and Nginx upstream checks verify healthy database connectivity before switching live traffic—preserving the previous image tag for immediate rollback.",
        ],
      },
      {
        heading: "Automate and Test Encrypted Backups",
        paragraphs: [
          "An untested backup is not a backup. Schedule encrypted daily `pg_dump` or `mongodump` snapshots to off-site object storage via Restic, rotate retention tiers automatically, and verify restoration periodically inside ephemeral staging containers.",
        ],
      },
    ],
  },
  {
    slug: "architecting-custom-telegram-discord-bots-and-reseller-apis",
    title: "Architecting Custom Telegram & Discord Bots with Reseller APIs and Payment Webhooks",
    subtitle:
      "How to engineer high-uptime commerce bots, automated digital fulfillment pipelines, and secure custom REST APIs.",
    excerpt:
      "A production blueprint for custom Telegram and Discord bots connected to payment webhooks, reseller inventories, and rate-limited backend APIs.",
    category: "Automation",
    contentType: "Technical Guide",
    tags: ["Telegram Bots", "Discord Bots", "Custom APIs", "Reseller Commerce"],
    authorName: "Karvion Automation & API Team",
    authorRole: "Bots, APIs & Commerce Systems",
    readingTime: "7 min read",
    publishedAt: "2026-12-08",
    updatedAt: "2026-12-10",
    status: "Published",
    isFeatured: true,
    relatedServiceSlugs: [
      "telegram-bot-development",
      "discord-bot-development",
      "api-development",
      "digital-commerce-reselling",
      "game-backend-development",
    ],
    seoTitle: "Custom Telegram & Discord Bots & APIs | Karvion",
    seoDescription:
      "Learn how to build production Telegram and Discord bots integrated with custom REST APIs, idempotent payment webhooks, and automated digital fulfillment.",
    sections: [
      {
        heading: "Separate Bot Interface from Fulfillment Business Logic",
        paragraphs: [
          "Never embed pricing rules, license inventory, or payment verification directly inside Telegram or Discord command handlers. Route every order through a versioned REST API backed by PostgreSQL transactions and Redis idempotency keys.",
          "When web storefronts, Telegram inline keyboards, and Discord slash commands share the same backend API, inventory counts, reseller balances, and audit logs stay synchronized across every selling channel.",
        ],
      },
      {
        heading: "Verify Payment Webhooks Cryptographically",
        paragraphs: [
          "Every third-party payment or supplier webhook must validate HMAC signatures, reject replayed timestamps, and lock order rows atomically before dispatching digital credentials, VPS provisioning requests, or Discord subscriber roles.",
        ],
      },
      {
        heading: "Host Bots on Hardened Containerized VPS Infrastructure",
        paragraphs: [
          "Run bot workers inside isolated Docker containers on hardened Linux VPS nodes with systemd/restart policies, health endpoints, structured error alerting, and automated encrypted database backups.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can one backend power both a website storefront and Telegram/Discord bots?",
        a: "Yes. Karvion Technologies builds unified REST APIs so your web store, reseller portal, Telegram bot, and Discord bot share one inventory, wallet, and order database.",
      },
      {
        q: "Do you handle hosting and VPS maintenance for custom bots?",
        a: "Yes. We both provision/sell managed Linux VPS servers and handle ongoing patching, security checking, and uptime monitoring.",
      },
    ],
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "General",
    question: "What services does Karvion Technologies provide?",
    answer:
      "Karvion Technologies provides end-to-end engineering across Cybersecurity & Authorized Penetration Testing, Custom Software & SaaS Development, Website Development, Mobile App Development, AI & Machine Learning Engineering, API Development & Management, Game Development, Authorized Reverse Engineering & Research, Network Engineering, Cloud & DevOps, Business Automation & Bots, UI/UX Engineering, Database Engineering, and Technology Consulting.",
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: "faq-2",
    category: "Clients",
    question: "Do you work with individual clients?",
    answer:
      "Yes. We work with individual founders, creators, and solo entrepreneurs as well as startups, SMBs, agencies, and enterprise organizations.",
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: "faq-3",
    category: "Clients",
    question: "Do you work with international customers?",
    answer:
      "Yes. Karvion Technologies serves clients globally with asynchronous and scheduled communication aligned across international time zones.",
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: "faq-4",
    category: "Engineering",
    question: "Can I request a completely custom project?",
    answer:
      "Yes. Most of our software, API, AI, and security engagements are custom-scoped around your specific business requirements, workflows, and technical constraints.",
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: "faq-5",
    category: "Mobile",
    question: "Do you develop Android applications?",
    answer:
      "Yes. We build native Android applications (Kotlin, Java) and cross-platform Android apps (Flutter, React Native) with secure backend APIs and Play Store deployment assistance.",
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: "faq-6",
    category: "Mobile",
    question: "Do you develop iOS applications?",
    answer:
      "Yes. We develop iOS applications natively and via cross-platform frameworks (React Native, Flutter), including backend integration, security testing, and publishing support.",
    displayOrder: 6,
    isPublished: true,
  },
  {
    id: "faq-7",
    category: "AI",
    question: "Can you develop an AI-powered application?",
    answer:
      "Yes. We engineer custom AI chatbots, AI agents, RAG knowledge bases, document-processing pipelines, and LLM integrations (OpenAI, Gemini, Claude) connected to your existing software.",
    displayOrder: 7,
    isPublished: true,
  },
  {
    id: "faq-8",
    category: "Cybersecurity",
    question: "Do you offer cybersecurity services?",
    answer:
      "Yes. We provide web application security testing, API security testing, vulnerability assessments, server hardening, firewall/cloud configuration reviews, secure code reviews, and DevSecOps consulting.",
    displayOrder: 8,
    isPublished: true,
  },
  {
    id: "faq-9",
    category: "Cybersecurity",
    question: "Do you perform authorized penetration testing?",
    answer:
      "Yes—strictly with signed written authorization from the system or domain owner, clearly defined target scope, rules of engagement, structured vulnerability reporting, and remediation guidance.",
    displayOrder: 9,
    isPublished: true,
  },
  {
    id: "faq-10",
    category: "APIs",
    question: "Can you develop REST APIs?",
    answer:
      "Yes. API engineering is one of our core strengths—covering REST/JSON APIs, authentication, API key management, rate limiting, webhooks, API gateways, documentation, and developer portals.",
    displayOrder: 10,
    isPublished: true,
  },
  {
    id: "faq-11",
    category: "Software",
    question: "Can you build a complete SaaS platform?",
    answer:
      "Yes. We design and build multi-tenant SaaS applications including frontend dashboards, backend APIs, PostgreSQL/MongoDB schemas, role-based access control, billing integrations, and cloud deployment.",
    displayOrder: 11,
    isPublished: true,
  },
  {
    id: "faq-12",
    category: "Gaming",
    question: "Do you develop games?",
    answer:
      "Yes. We build 2D/3D Android, iOS, and PC games (Unity, Unreal Engine, Godot, C#/C++) as well as game backends, multiplayer servers, APIs, launchers, and tournament platforms.",
    displayOrder: 12,
    isPublished: true,
  },
  {
    id: "faq-13",
    category: "Reverse Engineering",
    question: "Do you offer reverse engineering services?",
    answer:
      "Yes, strictly for authorized applications, client-owned systems, legacy software recovery, interoperability research, protocol analysis, and defensive security research. We never perform DRM bypassing, credential theft, or unauthorized exploitation.",
    displayOrder: 13,
    isPublished: true,
  },
  {
    id: "faq-14",
    category: "Cloud & DevOps",
    question: "Can you manage Linux VPS infrastructure?",
    answer:
      "Yes. We handle Ubuntu/Linux server administration, Docker containerization, Nginx reverse proxies, Cloudflare integration, firewall hardening, monitoring, CI/CD, and automated backups.",
    displayOrder: 14,
    isPublished: true,
  },
  {
    id: "faq-15",
    category: "Pricing",
    question: "How can I request a quotation?",
    answer:
      "Submit your project requirements via our Contact / Request a Quote page (/contact/). Every submission receives a unique reference ID and is reviewed to prepare a tailored proposal.",
    displayOrder: 15,
    isPublished: true,
  },
  {
    id: "faq-16",
    category: "Process",
    question: "How does the development process work?",
    answer:
      "We follow a structured 7-step lifecycle: Initial Discussion, Requirement Analysis, Proposal & Planning, Development & Execution, Testing & QA, Delivery & Deployment, and ongoing Support & Maintenance.",
    displayOrder: 16,
    isPublished: true,
  },
  {
    id: "faq-17",
    category: "Support",
    question: "Do you offer maintenance?",
    answer:
      "Yes. We offer monthly retainers and agreed maintenance plans covering security updates, dependency hygiene, uptime monitoring, bug fixes, and incremental feature work.",
    displayOrder: 17,
    isPublished: true,
  },
  {
    id: "faq-18",
    category: "Consulting",
    question: "Do you provide technical consultation?",
    answer:
      "Yes. You can book a technical consultation (/consultation/) for architecture review, technology stack selection, cybersecurity posture evaluation, or product roadmap planning.",
    displayOrder: 18,
    isPublished: true,
  },
  {
    id: "faq-19",
    category: "Contact",
    question: "How can I contact the company?",
    answer:
      "Reach us through the interactive enquiry form on /contact/ or email us directly at admin@karviontechnologies.in.",
    displayOrder: 19,
    isPublished: true,
  },
  {
    id: "faq-20",
    category: "Partnerships",
    question: "How can I collaborate with Karvion Technologies?",
    answer:
      "Agencies, startups, and technology partners can submit collaboration or outsourcing proposals through our Partnerships page (/partnerships/) or contact admin@karviontechnologies.in.",
    displayOrder: 20,
    isPublished: true,
  },
  {
    id: "faq-21",
    category: "Automation & Bots",
    question: "Do you build custom Telegram bots and Discord bots with custom APIs?",
    answer:
      "Yes. Karvion Technologies engineers production custom Telegram bots, Discord slash-command bots, and bespoke REST/webhook APIs for business automation, ticketing, payment workflows, AI assistants, and automated digital selling.",
    displayOrder: 21,
    isPublished: true,
  },
  {
    id: "faq-22",
    category: "VPS & Cloud",
    question: "Do you sell VPS servers as well as manage existing VPS infrastructure?",
    answer:
      "Yes. We provide both custom-sized NVMe Linux VPS provisioning/selling and full-lifecycle VPS management, including OS hardening, automated security updates, server security checking, Docker isolation, and encrypted backups.",
    displayOrder: 22,
    isPublished: true,
  },
  {
    id: "faq-23",
    category: "Digital Commerce",
    question: "Can you build third-party selling and reseller platforms?",
    answer:
      "Yes. We engineer authorized third-party product and service selling platforms, multi-tier reseller portals, supplier API integrations, automated digital delivery systems, and unified Web, Telegram, and Discord storefronts.",
    displayOrder: 23,
    isPublished: true,
  },
];

export const INITIAL_KEYWORDS: KeywordEntry[] = [
  {
    id: "kw-1",
    keyword: "software development and cybersecurity company",
    intent: "Navigational",
    serviceCategory: "Brand & Corporate",
    targetUrl: "/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Brand & Multi-Service Leads",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-2",
    keyword: "cybersecurity services and ethical hacking",
    intent: "Commercial investigation",
    serviceCategory: "Cybersecurity",
    targetUrl: "/services/cybersecurity/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Security Assessment Enquiries",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-3",
    keyword: "authorized penetration testing services",
    intent: "Transactional",
    serviceCategory: "Cybersecurity",
    targetUrl: "/services/penetration-testing/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Pentest Retainers",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-4",
    keyword: "custom software development company",
    intent: "Commercial investigation",
    serviceCategory: "Software Development",
    targetUrl: "/services/custom-software-development/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Custom Project Quotes",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-5",
    keyword: "ai chatbot and ai agent development services",
    intent: "Transactional",
    serviceCategory: "AI Engineering",
    targetUrl: "/services/ai-development/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "AI Engineering Projects",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-6",
    keyword: "custom rest api development company",
    intent: "Transactional",
    serviceCategory: "API Development",
    targetUrl: "/services/api-development/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "API & Gateway Builds",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-7",
    keyword: "saas application development services",
    intent: "Commercial investigation",
    serviceCategory: "Software Development",
    targetUrl: "/services/saas-development/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "SaaS MVP & Platform Builds",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-8",
    keyword: "linux vps administration and docker devops",
    intent: "Transactional",
    serviceCategory: "Infrastructure and DevOps",
    targetUrl: "/services/linux-server-administration/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "Medium",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Infrastructure Retainers",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-9",
    keyword: "authorized software reverse engineering services",
    intent: "Commercial investigation",
    serviceCategory: "Reverse Engineering",
    targetUrl: "/services/reverse-engineering/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "Medium",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Research & Compatibility Engagements",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-10",
    keyword: "telegram and discord bot development services",
    intent: "Transactional",
    serviceCategory: "Automation",
    targetUrl: "/services/telegram-bot-development/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "Medium",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Automation Builds",
    lastReviewedDate: "2026-12-08",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-11",
    keyword: "custom discord bot development services",
    intent: "Transactional",
    serviceCategory: "Automation",
    targetUrl: "/services/discord-bot-development/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Discord Bot & Community Builds",
    lastReviewedDate: "2026-12-10",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-12",
    keyword: "vps selling and managed linux hosting",
    intent: "Transactional",
    serviceCategory: "Infrastructure and DevOps",
    targetUrl: "/services/vps-selling-hosting/",
    market: "India & Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Managed VPS & Hosting Sales",
    lastReviewedDate: "2026-12-10",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
  {
    id: "kw-13",
    keyword: "third party digital product reselling platform",
    intent: "Commercial investigation",
    serviceCategory: "Digital Commerce",
    targetUrl: "/services/digital-commerce-reselling/",
    market: "Global",
    monthlyVolume: null,
    difficulty: null,
    competition: "Not sourced",
    priority: "High",
    currentRanking: null,
    impressions: null,
    clicks: null,
    conversionValue: "Reseller & Storefront Systems",
    lastReviewedDate: "2026-12-10",
    dataSource: "Initial Editorial Seed (Awaiting Search Console)",
  },
];

export const INITIAL_EMAIL_TEMPLATES = [
  {
    key: "enquiry_acknowledgement",
    subject: "Enquiry Received ({{referenceCode}}) — Karvion Technologies",
    body: "Hello {{fullName}},\n\nThank you for contacting Karvion Technologies regarding {{requiredService}}. Your enquiry reference is {{referenceCode}}.\n\nOur engineering team is reviewing your submission and will respond via {{preferredChannel}}.\n\nRegards,\nKarvion Technologies\nadmin@karviontechnologies.in",
  },
  {
    key: "enquiry_admin_alert",
    subject: "[New Enquiry {{referenceCode}}] {{requiredService}} — {{fullName}}",
    body: "New client enquiry submitted.\nReference: {{referenceCode}}\nClient: {{fullName}} ({{organization}})\nClient Type: {{clientType}}\nEmail: {{email}}\nPhone: {{phone}}\nService: {{requiredService}}\nBudget: {{estimatedBudget}}\nTimeline: {{expectedTimeline}}\nPreferred Channel: {{preferredChannel}}\n\nProject / Message:\n{{projectDescription}}\n\nReview in Admin CRM: {{adminUrl}}",
  },
  {
    key: "crm_client_reply",
    subject: "{{subject}}",
    body: "Hello {{fullName}},\n\n{{message}}\n\nBest regards,\nKarvion Technologies\nadmin@karviontechnologies.in",
  },
  {
    key: "consultation_acknowledgement",
    subject: "Consultation Request Received ({{referenceCode}}) — Karvion Technologies",
    body: "Hello {{fullName}},\n\nWe received your technical consultation request ({{referenceCode}}). We will follow up shortly with proposed scheduling options.\n\nKarvion Technologies",
  },
  {
    key: "quote_acknowledgement",
    subject: "Quotation Request Received ({{referenceCode}}) — Karvion Technologies",
    body: "Hello {{fullName}},\n\nThank you for requesting a project quotation ({{referenceCode}}). After reviewing your scope and requirements, we will prepare a milestone and pricing estimate.\n\nKarvion Technologies",
  },
  {
    key: "ticket_confirmation",
    subject: "Support Ticket Opened ({{ticketNumber}}) — Karvion Technologies",
    body: "Hello {{requesterName}},\n\nYour support ticket {{ticketNumber}} ('{{subject}}') has been logged in category {{category}}.\n\nKarvion Support Team",
  },
  {
    key: "ticket_admin_alert",
    subject: "[New Ticket {{ticketNumber}}] {{category}} — {{requesterName}}",
    body: "A new support ticket was submitted.\nTicket: {{ticketNumber}}\nRequester: {{requesterName}} ({{email}})\nCategory: {{category}}\nSubject: {{subject}}\n\nReview in Admin Console: {{adminUrl}}",
  },
  {
    key: "ticket_update",
    subject: "Update on Ticket {{ticketNumber}} — Karvion Technologies",
    body: "Hello {{requesterName}},\n\nYour ticket {{ticketNumber}} has been updated to status: {{status}}.\n\nLatest response:\n{{message}}\n\nKarvion Support Team",
  },
  {
    key: "newsletter_confirmation",
    subject: "Confirm Your Subscription — Karvion Technologies Insights",
    body: "Hello,\n\nPlease confirm your subscription to Karvion Technologies technical articles and engineering updates by visiting:\n{{confirmUrl}}\n\nIf you did not request this, ignore this email.",
  },
  {
    key: "contact_acknowledgement",
    subject: "Message Received ({{referenceCode}}) — Karvion Technologies",
    body: "Hello {{fullName}},\n\nThank you for reaching out to Karvion Technologies ({{referenceCode}}). We will respond as soon as possible.\n\nKarvion Technologies",
  },
  {
    key: "proposal_notification",
    subject: "Proposal Ready ({{referenceCode}}) — Karvion Technologies",
    body: "Hello {{fullName}},\n\nYour project proposal for {{projectTitle}} ({{referenceCode}}) is ready for review.\n\nKarvion Technologies",
  },
  {
    key: "project_status_update",
    subject: "Project Update — Karvion Technologies",
    body: "Hello {{fullName}},\n\nThere is a new milestone status update for {{projectTitle}}.\n\nKarvion Technologies",
  },
  {
    key: "account_verification",
    subject: "Verify Your Client Portal Account — Karvion Technologies",
    body: "Verify your Karvion Technologies Client Portal account using this link:\n{{verifyUrl}}",
  },
  {
    key: "password_reset",
    subject: "Password Reset Request — Karvion Technologies",
    body: "Use this time-limited link to reset your password:\n{{resetUrl}}",
  },
  {
    key: "portal_invitation",
    subject: "Your Karvion Client Portal Access Is Ready",
    body: "Hello {{fullName}},\n\nYour private Karvion Client Portal workspace has been provisioned for {{email}}.\n\nActivate and set your workspace password using this secure link:\n{{inviteUrl}}\n\nInside the portal, you can track project milestones, review deliverables, access invoices, and communicate directly with our engineering team.\n\nRegards,\nKarvion Technologies\nadmin@karviontechnologies.in",
  },
  {
    key: "lead_status_update",
    subject: "Update on Your Enquiry ({{referenceCode}}) — Karvion Technologies",
    body: "Hello {{fullName}},\n\nYour enquiry {{referenceCode}} ('{{projectTitle}}') has been updated to: {{status}}.\n\n{{message}}\n\nYou can reply directly to this email if you would like to share additional details.\n\nRegards,\nKarvion Technologies\nadmin@karviontechnologies.in",
  },
];

/**
 * Verified client testimonials with explicit written permission.
 * Populated only with genuine client approvals (never fabricated reviews).
 */
export const INITIAL_TESTIMONIALS: TestimonialItem[] = [];
