import {
  buildEnterpriseEmailHtml,
  buildEnterpriseEmailText,
  formatEmailTimestamp,
  safeString,
  sanitizeHeaderValue,
  sanitizeUrl,
  type EmailInfoRow,
  type EnterpriseEmailRenderSpec,
} from "@/lib/email-design";
import { getEnquiryStatusPresentation } from "@/lib/tracking";

export interface EmailSiteContext {
  companyName: string;
  officialEmail: string;
  domain: string;
}

export interface RenderedTemplateOutput {
  templateKey: string;
  subject: string;
  preheader: string;
  html: string;
  text: string;
  isInternalAdmin: boolean;
}

function cleanVars(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw || {})) {
    const val = safeString(v, 6000);
    if (val) out[k] = val;
  }
  // Normalize known alias fields
  if (!out.requiredService && out.serviceName) out.requiredService = out.serviceName;
  if (!out.fullName && out.requesterName) out.fullName = out.requesterName;
  if (!out.organization && out.organizationName) out.organization = out.organizationName;
  return out;
}

function pushIfPresent(rows: EmailInfoRow[], label: string, value?: string, monospace = false) {
  const clean = safeString(value, 500);
  if (!clean) return;
  rows.push({ label, value: clean, monospace });
}

function interpolateSafe(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
}

function isUninformativeValue(val?: string): boolean {
  const v = (val || "").trim().toLowerCase();
  return !v || v === "not specified" || v === "not provided" || v === "unspecified";
}

export function renderEnterpriseTemplate(opts: {
  templateKey: string;
  variables: Record<string, unknown>;
  site: EmailSiteContext;
  dbOverride?: { subject?: string; body?: string } | null;
}): RenderedTemplateOutput {
  const vars = cleanVars(opts.variables);
  const cleanDomain = sanitizeUrl(opts.site.domain, "https://www.karviontechnologies.in").replace(/\/+$/, "");
  const key = opts.templateKey.trim();

  const refCode = vars.referenceCode || vars.ticketNumber || "";
  const clientName = vars.fullName || "";
  const requestedService = vars.requiredService || "";
  const projectTitle = vars.projectTitle || "";
  const submittedAt = formatEmailTimestamp(vars.submittedAt || vars.createdAt);
  const updatedAt = formatEmailTimestamp(vars.updatedAt);

  let spec: EnterpriseEmailRenderSpec;

  if (key === "enquiry_admin_alert") {
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Requested Service", requestedService);
    pushIfPresent(infoRows, "Project Title", projectTitle);
    pushIfPresent(infoRows, "Submission Date", submittedAt);
    pushIfPresent(infoRows, "Client Email", vars.email);
    if (!isUninformativeValue(vars.phone)) pushIfPresent(infoRows, "Phone", vars.phone);
    if (!isUninformativeValue(vars.organization)) pushIfPresent(infoRows, "Organization", vars.organization);
    pushIfPresent(infoRows, "Client Type", vars.clientType);
    if (!isUninformativeValue(vars.estimatedBudget)) pushIfPresent(infoRows, "Estimated Budget", vars.estimatedBudget);
    if (!isUninformativeValue(vars.expectedTimeline)) pushIfPresent(infoRows, "Expected Timeline", vars.expectedTimeline);
    pushIfPresent(infoRows, "Preferred Channel", vars.preferredChannel);

    const subject =
      opts.dbOverride?.subject && opts.dbOverride.subject.trim()
        ? sanitizeHeaderValue(interpolateSafe(opts.dbOverride.subject, vars), 200)
        : sanitizeHeaderValue(
            `New Project Enquiry${refCode ? ` (${refCode})` : ""} — ${requestedService || projectTitle || clientName || "Client Submission"}`,
            200
          );

    spec = {
      eyebrow: "INTERNAL OPERATIONS NOTIFICATION",
      heading: "NEW PROJECT ENQUIRY",
      subject,
      preheader: `New enquiry${refCode ? ` ${refCode}` : ""} from ${clientName || "a client"}${requestedService ? ` for ${requestedService}` : ""}.`,
      leadParagraphs: [
        "A new client enquiry has been recorded through the KARVION TECHNOLOGIES platform and routed to the engineering review queue.",
      ],
      referenceCode: refCode || undefined,
      referenceLabel: "ENQUIRY REFERENCE NUMBER",
      statusBadge: { label: "NEW SUBMISSION · REVIEW REQUIRED", tone: "info" },
      infoSectionTitle: "CLIENT INFORMATION",
      infoRows,
      messageSectionTitle: "ADDITIONAL INFORMATION",
      messageBody: vars.projectDescription || vars.message || undefined,
      primaryCta: {
        label: "View Enquiry in Admin Console",
        url: sanitizeUrl(vars.adminUrl || `${cleanDomain}/admin/`, cleanDomain),
      },
      secondaryLink: {
        label: "Visit Official Website",
        url: `${cleanDomain}/`,
      },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
      isInternalAdmin: true,
    };
  } else if (
    key === "enquiry_acknowledgement" ||
    key === "enquiry_confirmation" ||
    key === "quote_acknowledgement" ||
    key === "consultation_acknowledgement" ||
    key === "contact_acknowledgement"
  ) {
    const isQuote = key === "quote_acknowledgement";
    const isConsultation = key === "consultation_acknowledgement";

    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Requested Service", requestedService);
    pushIfPresent(infoRows, "Project Title", projectTitle);
    pushIfPresent(infoRows, "Submission Date", submittedAt);
    if (!isUninformativeValue(vars.preferredChannel)) {
      pushIfPresent(infoRows, "Preferred Channel", vars.preferredChannel);
    }

    const greeting = clientName ? `Dear ${clientName},` : "Hello,";
    const opening = isQuote
      ? "Thank you for contacting KARVION TECHNOLOGIES regarding a project quotation."
      : isConsultation
        ? "Thank you for contacting KARVION TECHNOLOGIES to schedule a technical consultation."
        : "Thank you for contacting KARVION TECHNOLOGIES.";

    const trackUrl = vars.trackingUrl
      ? sanitizeUrl(vars.trackingUrl, cleanDomain)
      : `${cleanDomain}/track-enquiry/`;

    const subject = sanitizeHeaderValue(
      isQuote
        ? `Quotation Request Received${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`
        : isConsultation
          ? `Consultation Request Received${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`
          : `Enquiry Received${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`,
      200
    );

    spec = {
      eyebrow: "ENQUIRY CONFIRMATION",
      heading: "YOUR ENQUIRY HAS BEEN RECEIVED",
      subject,
      preheader: `We received your enquiry${refCode ? ` (${refCode})` : ""}. Please retain your reference number for future communication.`,
      leadParagraphs: [
        greeting,
        `${opening} We have successfully received your enquiry. Your reference number has been generated, and the information you submitted is available to our team for review.`,
        "Please retain your reference number for future communication regarding your enquiry. We appreciate your interest in KARVION TECHNOLOGIES.",
      ],
      referenceCode: refCode || undefined,
      referenceLabel: "YOUR REFERENCE NUMBER",
      statusBadge: { label: "ENQUIRY RECEIVED", tone: "success" },
      infoSectionTitle: "CLIENT INFORMATION",
      infoRows,
      nextStepsTitle: "WHAT HAPPENS NEXT",
      nextSteps: [
        {
          code: "01",
          title: "Engineering Review",
          description: "Our engineering team reviews your requirements, target platform, and technical scope.",
        },
        {
          code: "02",
          title: "Technical Alignment",
          description: "If clarifications or a technical call are needed, we will contact you using your preferred channel.",
        },
        {
          code: "03",
          title: "Next Steps & Tracking",
          description: "You can check live status updates anytime using your reference number on our enquiry tracker.",
        },
      ],
      primaryCta: vars.trackingUrl
        ? { label: "Track Enquiry Status", url: trackUrl }
        : { label: "Explore Our Services", url: `${cleanDomain}/services/` },
      secondaryLink: vars.trackingUrl
        ? { label: "Explore Our Services", url: `${cleanDomain}/services/` }
        : { label: "Visit Official Website", url: `${cleanDomain}/` },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else if (key === "lead_status_update" || key === "enquiry_status_update") {
    const statusText = vars.status || "Under Review";
    const presentation = getEnquiryStatusPresentation(statusText);
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Requested Service", requestedService);
    pushIfPresent(infoRows, "Project Title", projectTitle);
    pushIfPresent(infoRows, "Current Status", presentation.label);
    pushIfPresent(infoRows, "Last Updated", updatedAt);

    const trackUrl = vars.trackingUrl
      ? sanitizeUrl(vars.trackingUrl, cleanDomain)
      : `${cleanDomain}/track-enquiry/`;

    const subject = sanitizeHeaderValue(
      `Enquiry Status Update${refCode ? ` (${refCode})` : ""}: ${presentation.label} — ${opts.site.companyName}`,
      200
    );

    spec = {
      eyebrow: "ENQUIRY STATUS UPDATE",
      heading: "YOUR ENQUIRY STATUS HAS BEEN UPDATED",
      subject,
      preheader: `Enquiry${refCode ? ` ${refCode}` : ""} is now ${presentation.label}.`,
      leadParagraphs: [
        clientName ? `Dear ${clientName},` : "Hello,",
        `The status of your enquiry with KARVION TECHNOLOGIES has been updated to ${presentation.label}.`,
        presentation.summary,
      ],
      referenceCode: refCode || undefined,
      referenceLabel: "ENQUIRY REFERENCE NUMBER",
      statusBadge: {
        label: presentation.label.toUpperCase(),
        tone: presentation.tone,
      },
      infoSectionTitle: "ENQUIRY SUMMARY",
      infoRows,
      messageSectionTitle: "NOTES FROM OUR TEAM",
      messageBody: vars.message || presentation.nextSteps,
      primaryCta: vars.trackingUrl
        ? { label: "Track Enquiry Status", url: trackUrl }
        : { label: "Visit Official Website", url: `${cleanDomain}/` },
      secondaryLink: {
        label: "Contact Engineering Desk",
        url: `${cleanDomain}/contact/`,
      },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else if (key === "additional_info_request") {
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Requested Service", requestedService);
    pushIfPresent(infoRows, "Project Title", projectTitle);
    pushIfPresent(infoRows, "Request Date", updatedAt);

    const trackUrl = vars.trackingUrl
      ? sanitizeUrl(vars.trackingUrl, cleanDomain)
      : `${cleanDomain}/track-enquiry/`;

    const subject = sanitizeHeaderValue(
      `Additional Information Required${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`,
      200
    );

    spec = {
      eyebrow: "INFORMATION REQUEST",
      heading: "ADDITIONAL INFORMATION REQUIRED",
      subject,
      preheader: `Please share additional project details for enquiry${refCode ? ` ${refCode}` : ""}.`,
      leadParagraphs: [
        clientName ? `Dear ${clientName},` : "Hello,",
        "While reviewing your enquiry, our engineering team identified a few additional details needed to proceed with technical scoping.",
      ],
      referenceCode: refCode || undefined,
      referenceLabel: "REFERENCE NUMBER TO INCLUDE IN REPLY",
      statusBadge: { label: "ADDITIONAL INFORMATION REQUIRED", tone: "warning" },
      infoSectionTitle: "ENQUIRY DETAILS",
      infoRows,
      messageSectionTitle: "REQUESTED INFORMATION",
      messageBody:
        vars.requestedInfo ||
        vars.message ||
        "Please reply directly to this email with your project scope clarifications, target timeline, and integration requirements.",
      nextStepsTitle: "HOW TO RESPOND",
      nextSteps: [
        {
          code: "01",
          title: "Reply Directly",
          description: `Reply to this email (${opts.site.officialEmail}) and keep ${refCode || "your reference number"} in the subject or body.`,
        },
        {
          code: "02",
          title: "Include Technical Context",
          description: "Share any relevant API specs, compliance constraints, or architecture documents.",
        },
      ],
      primaryCta: vars.trackingUrl
        ? { label: "View Enquiry Status", url: trackUrl }
        : { label: "Visit Official Website", url: `${cleanDomain}/` },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else if (
    key === "project_communication" ||
    key === "project_status_update" ||
    key === "proposal_notification"
  ) {
    const isProposal = key === "proposal_notification";
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Project Title", projectTitle);
    pushIfPresent(infoRows, "Requested Service", requestedService);
    if (vars.status) pushIfPresent(infoRows, "Milestone Status", vars.status);
    pushIfPresent(infoRows, "Updated Date", updatedAt);

    const subject = sanitizeHeaderValue(
      vars.subject ||
        (isProposal
          ? `Proposal Ready${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`
          : `Project Update${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`),
      200
    );

    spec = {
      eyebrow: isProposal ? "PROPOSAL NOTIFICATION" : "PROJECT COMMUNICATION",
      heading: isProposal ? "PROJECT PROPOSAL READY FOR REVIEW" : "PROJECT UPDATE",
      subject,
      preheader: `${projectTitle || "Your project"} update${refCode ? ` (${refCode})` : ""} from KARVION TECHNOLOGIES.`,
      leadParagraphs: [
        clientName ? `Dear ${clientName},` : "Hello,",
        isProposal
          ? "Our engineering team has prepared a structured proposal for your review. Please find the summary below and reply to coordinate next steps."
          : "Here is an engineering update regarding your active project with KARVION TECHNOLOGIES.",
      ],
      referenceCode: refCode || undefined,
      referenceLabel: "PROJECT / ENQUIRY REFERENCE",
      statusBadge: vars.status ? { label: vars.status.toUpperCase(), tone: "info" } : undefined,
      infoSectionTitle: "PROJECT DETAILS",
      infoRows,
      messageSectionTitle: "COMMUNICATION DETAILS",
      messageBody: vars.message || undefined,
      primaryCta: {
        label: vars.portalUrl ? "Open Client Portal" : "Visit Official Website",
        url: sanitizeUrl(vars.portalUrl || vars.trackingUrl || `${cleanDomain}/`, cleanDomain),
      },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else if (key === "crm_client_reply") {
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Response Date", updatedAt);

    const subject = sanitizeHeaderValue(
      vars.subject || `Regarding Your Enquiry${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`,
      200
    );

    spec = {
      eyebrow: "DIRECT ENGINEERING RESPONSE",
      heading: subject,
      subject,
      preheader: vars.message ? vars.message.slice(0, 140) : `Message from ${opts.site.companyName}`,
      leadParagraphs: [clientName ? `Dear ${clientName},` : "Hello,"],
      referenceCode: refCode || undefined,
      referenceLabel: "REFERENCE NUMBER",
      infoSectionTitle: "CORRESPONDENCE DETAILS",
      infoRows,
      messageSectionTitle: "MESSAGE",
      messageBody: vars.message || "Thank you for contacting KARVION TECHNOLOGIES.",
      primaryCta: vars.trackingUrl
        ? { label: "View Enquiry Status", url: sanitizeUrl(vars.trackingUrl, cleanDomain) }
        : { label: "Visit Official Website", url: `${cleanDomain}/` },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else if (key === "ticket_confirmation" || key === "ticket_admin_alert" || key === "ticket_update") {
    const isAdmin = key === "ticket_admin_alert";
    const isUpdate = key === "ticket_update";
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Requester", vars.requesterName || clientName);
    pushIfPresent(infoRows, "Ticket Number", vars.ticketNumber || refCode, true);
    pushIfPresent(infoRows, "Category", vars.category);
    pushIfPresent(infoRows, "Subject", vars.subject);
    if (vars.status) pushIfPresent(infoRows, "Status", vars.status);
    if (isAdmin && vars.email) pushIfPresent(infoRows, "Requester Email", vars.email);
    pushIfPresent(infoRows, "Timestamp", updatedAt);

    const subject = sanitizeHeaderValue(
      isAdmin
        ? `[Support Ticket ${vars.ticketNumber || ""}] ${vars.category || "Support"} — ${vars.requesterName || "Client"}`
        : isUpdate
          ? `Support Ticket Update (${vars.ticketNumber || ""}) — ${opts.site.companyName}`
          : `Support Ticket Opened (${vars.ticketNumber || ""}) — ${opts.site.companyName}`,
      200
    );

    spec = {
      eyebrow: isAdmin ? "INTERNAL SUPPORT ALERT" : "CLIENT SUPPORT COMMUNICATIONS",
      heading: isAdmin
        ? "SUPPORT TICKET NOTIFICATION"
        : isUpdate
          ? "SUPPORT TICKET UPDATED"
          : "SUPPORT TICKET RECEIVED",
      subject,
      preheader: `Support ticket ${vars.ticketNumber || ""}: ${vars.subject || vars.status || "Update"}`,
      leadParagraphs: isAdmin
        ? ["A support ticket requires review in the KARVION TECHNOLOGIES Support Operations Console."]
        : isUpdate
          ? [
              vars.requesterName ? `Dear ${vars.requesterName},` : "Hello,",
              `Your support ticket ${vars.ticketNumber || ""} has been updated to status: ${vars.status || "In Progress"}.`,
            ]
          : [
              vars.requesterName ? `Dear ${vars.requesterName},` : "Hello,",
              `Your support ticket ${vars.ticketNumber || ""} has been logged by our engineering support desk. Please retain your ticket number for reference.`,
            ],
      referenceCode: vars.ticketNumber || refCode || undefined,
      referenceLabel: "SUPPORT TICKET NUMBER",
      statusBadge: vars.status
        ? { label: vars.status.toUpperCase(), tone: vars.status === "Resolved" ? "success" : "info" }
        : isAdmin
          ? undefined
          : { label: "TICKET LOGGED", tone: "success" },
      infoSectionTitle: "TICKET INFORMATION",
      infoRows,
      messageSectionTitle: isUpdate ? "LATEST RESPONSE" : "DETAILS",
      messageBody: vars.message || undefined,
      primaryCta: {
        label: isAdmin ? "Open Admin Support Console" : "Open Support Center",
        url: sanitizeUrl(isAdmin ? vars.adminUrl || `${cleanDomain}/admin/` : `${cleanDomain}/support/`, cleanDomain),
      },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
      isInternalAdmin: isAdmin,
    };
  } else if (key === "newsletter_confirmation") {
    const confirmUrl = sanitizeUrl(vars.confirmUrl || `${cleanDomain}/`, cleanDomain);
    const unsubUrl = vars.unsubscribeUrl ? sanitizeUrl(vars.unsubscribeUrl, cleanDomain) : undefined;
    const subject = sanitizeHeaderValue(`Confirm Your Subscription — ${opts.site.companyName}`, 200);

    spec = {
      eyebrow: "SUBSCRIPTION VERIFICATION",
      heading: "CONFIRM YOUR INSIGHTS SUBSCRIPTION",
      subject,
      preheader: "Confirm your email address to receive technical articles and engineering updates from KARVION TECHNOLOGIES.",
      leadParagraphs: [
        "Hello,",
        "You requested engineering updates and technical articles from KARVION TECHNOLOGIES. Please confirm your email address using the button below to activate delivery.",
        "If you did not initiate this request, you may safely ignore this email.",
      ],
      primaryCta: { label: "Confirm Subscription", url: confirmUrl },
      secondaryLink: { label: "Visit Official Website", url: `${cleanDomain}/` },
      unsubscribeUrl: unsubUrl,
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else if (key === "account_verification" || key === "password_reset" || key === "portal_invitation") {
    const isReset = key === "password_reset";
    const isInvite = key === "portal_invitation";
    const actionUrl = sanitizeUrl(
      vars.verifyUrl || vars.resetUrl || vars.inviteUrl || `${cleanDomain}/portal/`,
      cleanDomain
    );
    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Account Name", clientName);
    pushIfPresent(infoRows, "Account Email", vars.email);
    pushIfPresent(infoRows, "Issued At", updatedAt);

    const subject = sanitizeHeaderValue(
      isReset
        ? `Password Reset Request — ${opts.site.companyName}`
        : isInvite
          ? `Your Client Portal Access Is Ready — ${opts.site.companyName}`
          : `Verify Your Client Portal Account — ${opts.site.companyName}`,
      200
    );

    spec = {
      eyebrow: "CLIENT PORTAL SECURITY",
      heading: isReset
        ? "PASSWORD RESET REQUEST"
        : isInvite
          ? "CLIENT PORTAL WORKSPACE PROVISIONED"
          : "VERIFY YOUR PORTAL ACCOUNT",
      subject,
      preheader: isReset
        ? "Use your time-limited link to reset your KARVION Client Portal password."
        : isInvite
          ? "Activate your private KARVION Client Portal workspace."
          : "Verify your email address to activate your KARVION Client Portal account.",
      leadParagraphs: [
        clientName ? `Dear ${clientName},` : "Hello,",
        isReset
          ? "A password reset request was received for your KARVION TECHNOLOGIES Client Portal account. Use the secure, time-limited link below to set a new password."
          : isInvite
            ? "Your private KARVION TECHNOLOGIES Client Portal workspace has been provisioned. Activate your access and set your password using the secure button below."
            : "Please verify your email address using the button below to activate your KARVION TECHNOLOGIES Client Portal account.",
        isReset
          ? "If you did not request a password reset, no action is required and your current password remains unchanged."
          : "Inside the portal, you can review project milestones, deliverables, and engineering communications.",
      ],
      infoSectionTitle: "ACCOUNT DETAILS",
      infoRows,
      primaryCta: {
        label: isReset ? "Reset Password" : isInvite ? "Activate Client Portal" : "Verify Portal Account",
        url: actionUrl,
      },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  } else {
    // Safe fallback for any custom/future template key — NEVER dumps raw JSON
    const dbSubj = opts.dbOverride?.subject ? interpolateSafe(opts.dbOverride.subject, vars) : "";
    const dbBody = opts.dbOverride?.body ? interpolateSafe(opts.dbOverride.body, vars) : "";

    const infoRows: EmailInfoRow[] = [];
    pushIfPresent(infoRows, "Client Name", clientName);
    pushIfPresent(infoRows, "Reference Number", refCode, true);
    pushIfPresent(infoRows, "Requested Service", requestedService);
    pushIfPresent(infoRows, "Project Title", projectTitle);
    if (vars.status) pushIfPresent(infoRows, "Status", vars.status);
    pushIfPresent(infoRows, "Date", updatedAt);

    const subject = sanitizeHeaderValue(
      dbSubj || vars.subject || `Notification${refCode ? ` (${refCode})` : ""} — ${opts.site.companyName}`,
      200
    );

    const messageParagraphs = (dbBody || vars.message || "You have a new communication from KARVION TECHNOLOGIES.")
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    spec = {
      eyebrow: "CORPORATE NOTIFICATION",
      heading: subject,
      subject,
      preheader: messageParagraphs[0]?.slice(0, 140) || `Communication from ${opts.site.companyName}`,
      leadParagraphs: messageParagraphs,
      referenceCode: refCode || undefined,
      infoSectionTitle: "DETAILS",
      infoRows,
      primaryCta: {
        label: "Visit Official Website",
        url: `${cleanDomain}/`,
      },
      companyName: opts.site.companyName,
      officialEmail: opts.site.officialEmail,
      domain: cleanDomain,
    };
  }

  return {
    templateKey: key,
    subject: spec.subject,
    preheader: spec.preheader,
    html: buildEnterpriseEmailHtml(spec),
    text: buildEnterpriseEmailText(spec),
    isInternalAdmin: Boolean(spec.isInternalAdmin),
  };
}
