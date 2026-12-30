import type { HubSection } from "./content-hub";

export const extendedPages: Record<string, {
  eyebrow: string;
  title: string;
  introduction: string;
  sections: HubSection[];
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  note?: string;
}> = {
  enterprise: {
    eyebrow: "For growing teams",
    title: "Make each team’s signing work easier to follow.",
    introduction: "Standard eSignature supports multi-user organization workspaces, reusable templates, document credits and mobile signing. Start with the workflows your teams handle every week.",
    primaryHref: "/request-demo", primaryLabel: "Request a workflow review", secondaryHref: "/pricing", secondaryLabel: "Compare plans",
    sections: [
      { title: "Set up a shared workspace", description: "Invite colleagues into an organization and keep templates and signature requests associated with that workspace.", points: ["Organization membership and roles", "Workspace-specific requests and templates", "Credit balance visibility"], status: "Available now" },
      { title: "Route documents to the people who need to sign", description: "Prepare a document once, add multiple recipients and set a sequential or parallel signing order.", points: ["Reusable PDF templates", "Signer order and status tracking", "WhatsApp link and configured email delivery"], status: "Available now" },
      { title: "Discuss scale and rollout", description: "Share your expected volume and document types with our team so we can assess fit and rollout needs.", points: ["Business and Enterprise plan inquiries", "Workflow onboarding discussion", "Custom requirements review"], status: "Contact our team" },
    ],
    note: "Public REST API, SSO, SCIM, CRM connectors, regional data residency options and dedicated enterprise support have not been verified as available. Ask about them; they are not included as live features on this page.",
  },
  integrations: {
    eyebrow: "Connect the signing flow",
    title: "Start with the channels your customers already use.",
    introduction: "The current workspace supports WhatsApp sharing and email delivery, plus document uploads and signed PDF downloads. We are documenting CRM and cloud-drive connections separately from those available channels.",
    sections: [
      { title: "WhatsApp delivery", description: "Send the signer a private link using the organization’s configured WhatsApp Business settings or the platform fallback.", points: ["Mobile browser signing link", "Per-organization configuration", "Fallback delivery behavior"], status: "Available now" },
      { title: "Email delivery", description: "Use organization or platform SMTP settings when they are configured for the workspace.", points: ["Request and reminder messages", "SMTP settings in workspace configuration", "Review delivery status in the request"], status: "Available now" },
      { title: "CRM and cloud-drive connectors", description: "The app does not currently provide customer-configured Google Drive, Zoho CRM, Salesforce or Microsoft integrations.", points: ["Google Drive connection is planned", "Zoho CRM connection is planned", "No connected-app marketplace is available yet"], status: "Planned" },
    ],
    primaryHref: "/contact", primaryLabel: "Request an integration", secondaryHref: "/how-it-works", secondaryLabel: "See the workflow",
  },
  developers: {
    eyebrow: "For product and engineering teams",
    title: "Build with Standard eSignature when the public API is ready.",
    introduction: "The current application has authenticated web routes for its own workspace. It does not yet publish a supported third-party REST API, OAuth client flow, SDK or developer sandbox.",
    sections: [
      { title: "What works today", description: "Teams can prepare, send and track requests inside the Standard eSignature application.", points: ["Authenticated workspace routes", "PDF templates and signing requests", "Signed PDF and audit-certificate downloads"], status: "Available in the app" },
      { title: "What is not a public integration surface", description: "The existing `/api/*` routes use application sessions and are not a versioned, supported external API contract.", points: ["No public API credentials", "No SDK package or OpenAPI contract", "No outgoing signing-event webhooks"], status: "Not available" },
      { title: "Discuss an integration pilot", description: "Tell us which system should start a request, which events it needs and where completed records should go.", points: ["Describe the system and data flow", "Share expected request volume", "Ask about API roadmap timing"], status: "Contact our team" },
    ],
    primaryHref: "/contact", primaryLabel: "Discuss an integration", secondaryHref: "/features", secondaryLabel: "Review app capabilities",
  },
  "api-docs": {
    eyebrow: "API availability",
    title: "Public API documentation is not available yet.",
    introduction: "We will publish a versioned API reference, authentication model, sample requests and sandbox details when they are supported. The current application endpoints are for the Standard eSignature web app only.",
    sections: [
      { title: "No public credentials or endpoints", description: "Do not build an external integration against internal app routes. They may change and are not a supported customer interface.", points: ["No developer API keys", "No OAuth client credentials", "No published rate limits or service-level commitment"], status: "Not available" },
      { title: "Planned developer foundation", description: "The roadmap calls for a versioned API and event delivery after tenant isolation and abuse controls are verified.", points: ["OpenAPI schema and examples", "Sandbox and scoped credentials", "Signed event webhooks with retry controls"], status: "Planned" },
      { title: "Share your use case", description: "We can record your needs while the public interface is being designed.", points: ["Document and recipient creation", "Completion event and signed PDF access", "CRM, HRIS or document repository target"], status: "Contact our team" },
    ],
    primaryHref: "/contact", primaryLabel: "Talk to the team", secondaryHref: "/developers", secondaryLabel: "Developer overview",
  },
  help: {
    eyebrow: "Help center",
    title: "Find the next step for your signing request.",
    introduction: "Start with these practical guides. If a request is stuck or a signer cannot complete it, contact the team with the document title and request status—never send a signer’s private link in a public message.",
    sections: [
      { title: "Prepare and send", description: "Create a request from a PDF template, add recipients and place fields before sending.", points: ["Choose a template in the workspace", "Check each signer’s email or mobile number", "Confirm signing order and verification settings"], status: "Guide" },
      { title: "Help a signer on mobile", description: "The signer can open the link in their phone browser. Camera and location permission prompts appear only when those checks are required.", points: ["Use the original message link", "Allow camera/location only when requested and comfortable", "Ask the sender to issue a new link if the old one expired"], status: "Guide" },
      { title: "Credits, billing and account help", description: "Review the dashboard credit balance and pricing page before sending. Contact the team for payment or balance questions.", points: ["Personal includes 10 total documents", "Standard (₹499/mo) includes 100 documents per month", "Business (₹1,499/mo) includes 500 documents per month & up to 10 users"], status: "Guide" },
    ],
    primaryHref: "/contact", primaryLabel: "Contact support", secondaryHref: "/how-it-works", secondaryLabel: "Read how it works",
  },
  resources: {
    eyebrow: "Resources",
    title: "Useful context before you send a document.",
    introduction: "Short, product-specific guides for choosing a workflow, preparing a PDF and understanding the record a signer receives.",
    sections: [
      { title: "Sender and signer walkthrough", description: "Follow the flow from document setup through mobile signing and completion.", points: ["Business sender steps", "Mobile WhatsApp signer steps", "Signed PDF and certificate"], status: "Read the guide" },
      { title: "Feature reference", description: "Understand the current field types, delivery options, verification settings and request history.", points: ["PDF field placement", "Multi-party signing order", "Selfie and GPS consent options"], status: "Read the guide" },
      { title: "Pricing and legal scope", description: "Check the document-credit tiers and distinguish standard electronic signatures from Aadhaar eSign services.", points: ["Monthly and yearly plans", "Credits and top-ups", "Security and legal disclosure"], status: "Read the guide" },
    ],
    primaryHref: "/features", primaryLabel: "Browse features", secondaryHref: "/security", secondaryLabel: "Read security details",
  },
  trust: {
    eyebrow: "Trust center",
    title: "See what the signing record proves—and what it does not.",
    introduction: "Review the controls used by the current product and the limits of its standard electronic-signature workflow. We do not claim third-party certifications that are not in place.",
    sections: [
      { title: "Protect the request in transit", description: "The production site should use HTTPS and signing links can be configured to expire. Production deployment and storage settings still require environment-level verification.", points: ["HTTPS during transport", "High-entropy signer tokens", "Configurable link expiry"], status: "Product controls" },
      { title: "Keep a record of the document", description: "The app computes SHA-256 document hashes and records events for the completion certificate and QR verification flow.", points: ["Document hash", "Request and signer audit events", "Certificate and verification route"], status: "Product controls" },
      { title: "Understand the assurance boundary", description: "Selfie and GPS are consent-based supporting evidence, not a certified identity check. Standard eSignature is not UIDAI Aadhaar eSign.", points: ["No Aadhaar authentication", "No ISO or SOC certification claim", "No qualified signature claim"], status: "Important" },
    ],
    primaryHref: "/security", primaryLabel: "Read security details", secondaryHref: "/contact", secondaryLabel: "Ask a trust question",
  },
  demo: {
    eyebrow: "Request a demo",
    title: "Bring one real document workflow to the conversation.",
    introduction: "Tell us who sends the document, how many people sign and what proof your team needs afterward. We’ll use that context to discuss whether the current product fits.",
    sections: [
      { title: "Describe the agreement", description: "A useful walkthrough begins with a representative document and the points where people need to act.", points: ["Document type and signer roles", "Sequential or parallel approvals", "Mobile signing and optional verification needs"], status: "Before the conversation" },
      { title: "Set your volume and delivery context", description: "The right plan depends on document volume, workspace structure and delivery setup.", points: ["Approximate monthly documents", "Personal or business workspace", "WhatsApp and email configuration"], status: "Before the conversation" },
      { title: "Send an inquiry", description: "The contact form saves your request so the Super Admin team can review it.", points: ["No payment is taken by this form", "You can ask for a product demo or business review", "Sensitive documents should not be attached"], status: "Next step" },
    ],
    primaryHref: "/contact", primaryLabel: "Request the demo", secondaryHref: "/pricing", secondaryLabel: "Review pricing",
  },
  privacy: {
    eyebrow: "Privacy Policy · Version 1.0 · Last updated: December 30, 2026",
    title: "Your agreements and signing data stay protected.",
    introduction:
      "This Privacy Policy explains how Standard eSignature collects, uses, stores, and protects personal data in accordance with the Digital Personal Data Protection Act, 2023 (DPDP Act 2023) and applicable Indian law.",
    sections: [
      {
        title: "Data we collect & purpose",
        description:
          "We process only the data required to deliver electronic signature requests, verify signers with consent, maintain audit trails, and manage workspace billing.",
        points: [
          "Account data: name, verified email, phone number, workspace name, and optional GSTIN/billing address",
          "Document & signer data: uploaded PDFs, recipient contact details, signatures, timestamps, IP addresses, and optional consent-based selfie or GPS location",
          "Usage & security logs: login history, API/webhook delivery status, and anti-abuse rate-limit telemetry",
        ],
      },
      {
        title: "Data retention & deletion",
        description:
          "Workspace owners control their documents and can export or request permanent deletion of workspace data at any time. Security and billing records are retained as required by Indian tax and statutory law.",
        points: [
          "Active documents remain accessible while your workspace is open or per your configured retention settings",
          "Deleted templates and temporary upload tokens are removed from active storage promptly",
          "Tax invoices and payment ledger entries are retained for statutory compliance periods",
        ],
      },
      {
        title: "Your rights & Grievance Officer (DPDP Act 2023)",
        description:
          "Under the DPDP Act 2023, you may access, correct, export, or request erasure of your personal data, or withdraw consent for optional processing.",
        points: [
          "Grievance Officer: Standard eSignature Privacy Team",
          "Email: info@standardesignature.com · Phone / WhatsApp: +91 96864 75787",
          "Response window: acknowledgement within 48 hours; resolution within 15 business days",
        ],
      },
    ],
    primaryHref: "/contact",
    primaryLabel: "Contact Privacy Team",
    secondaryHref: "/security",
    secondaryLabel: "Review Security",
    note: "Standard eSignature never sells personal data to third parties or uses customer agreements to train public AI models.",
  },
  terms: {
    eyebrow: "Terms of Service · Version 1.0 · Last updated: December 30, 2026",
    title: "Clear terms for secure electronic signing.",
    introduction:
      "These Terms of Service govern your access to Standard eSignature, including our web application, signing links, REST API, and webhooks.",
    sections: [
      {
        title: "Accounts, workspaces & lawful use",
        description:
          "You are responsible for safeguarding account credentials, workspace member permissions, and ensuring you have authority to send documents to recipients.",
        points: [
          "Provide accurate account and billing information and keep passwords confidential",
          "Do not send spam, phishing links, unlawful content, or documents requiring excluded notarization",
          "Standard eSignature provides electronic signatures supported by Section 10A of the IT Act, 2000; it is not UIDAI Aadhaar eSign unless explicitly enabled via a licensed ESP",
        ],
      },
      {
        title: "Billing, refunds & cancellation",
        description:
          "Paid subscriptions renew automatically on the selected monthly or annual cycle unless cancelled before the renewal date. Taxes/GST are shown where applicable.",
        points: [
          "You may downgrade or cancel your subscription anytime from Settings → Plan & Billing",
          "Duplicate or erroneous charges are refunded within 7–10 business days after verification",
          "Unused monthly document credits do not roll over unless explicitly included in a top-up pack",
        ],
      },
      {
        title: "Security, availability & governing law",
        description:
          "We maintain industry-standard encryption, tenant isolation, and SHA-256 document hashing to protect completed agreements.",
        points: [
          "Report suspected phishing or unauthorized signing links immediately to info@standardesignature.com",
          "These terms are governed by the laws of India, with exclusive jurisdiction in the competent courts of Tamil Nadu, India",
          "This platform does not provide legal advice; consult qualified counsel for jurisdiction-specific document validity requirements",
        ],
      },
    ],
    primaryHref: "/contact",
    primaryLabel: "Contact Support",
    secondaryHref: "/pricing",
    secondaryLabel: "Review Plans",
    note: "Support: info@standardesignature.com · +91 96864 75787 (Mon–Sat, 9:30 AM – 6:30 PM IST).",
  },
};
