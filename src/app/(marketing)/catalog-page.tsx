import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, FileCheck2, FileSignature, ShieldCheck } from "lucide-react";
import { Subpage3DHero } from "./subpage-3d-hero";

const products: Record<string, { title: string; lead: string; state: string; steps: string[] }> = {
  "electronic-signatures": { title: "Electronic signatures that keep the work moving.", lead: "Prepare an agreement, invite people to sign and keep the finished document with its activity record.", state: "Available in the workspace", steps: ["Upload a PDF or use a template", "Place signature and information fields", "Invite signers by WhatsApp or configured email", "Track completion and retrieve the signed PDF"] },
  "request-signatures": { title: "Request signatures with a clear next step.", lead: "Set the recipient order, prepare fields and share a secure browser link with each signer.", state: "Available in the workspace", steps: ["Add recipients and roles", "Choose sequential or parallel signing", "Set optional selfie and GPS requirements", "Follow request status"] },
  "document-editor": { title: "Prepare the document before it reaches a signer.", lead: "Place fields on a PDF canvas and assign each field to the intended recipient.", state: "Available in the workspace", steps: ["Choose a document", "Place signature, initials, date and text fields", "Assign a signer role", "Review the request before sending"] },
  "document-management": { title: "Keep active requests and signed records together.", lead: "Review document status, open request details and download completed PDF records from the organization workspace.", state: "Available in the workspace", steps: ["Review request status", "Open signer and audit activity", "Download the available PDF", "Manage templates in the workspace"] },
  templates: { title: "Reuse the documents your team sends often.", lead: "Prepare a PDF template with signer roles and fields to reduce repeated setup.", state: "Available in the workspace", steps: ["Upload a PDF", "Create and assign fields", "Save the template", "Start a new request from the saved template"] },
  "bulk-sending": { title: "Prepare repeatable requests for multiple recipients.", lead: "The request flow accepts a recipient list and creates separately addressed signing requests.", state: "Available; verify CSV workflow before high-volume use", steps: ["Choose a template", "Provide recipient rows", "Review individual requests", "Track each signer separately"] },
  "web-forms": { title: "Collect agreement details before a request is prepared.", lead: "Public self-service web forms are on the product roadmap and are not available to publish today.", state: "Planned", steps: ["Define a public intake form", "Map responses into a template", "Create an isolated request per response", "Review submissions and deliver for signature"] },
  "pdf-tools": { title: "Turn common documents into signing-ready PDFs.", lead: "Upload supported documents to the workspace and prepare a PDF for signing.", state: "Available in the workspace; format coverage depends on server configuration", steps: ["Upload the source document", "Review converted PDF pages", "Place signer fields", "Create a request"] },
  "agreement-automation": { title: "Connect agreement steps to the systems your team uses.", lead: "External REST API, signed webhooks and workflow automation are planned; current internal app routes are not a public integration API.", state: "Roadmap", steps: ["Define the trigger and data contract", "Configure a supported integration", "Handle signed event delivery", "Archive the final agreement"] },
  "agreement-management": { title: "Follow agreements from request to completion.", lead: "Use workspace request states and event history to see who still needs to act.", state: "Available in the workspace", steps: ["See the current request state", "Review signer activity", "Follow up with the available reminder flow", "Keep the completed PDF and certificate"] },
  "mobile-signing": { title: "A signer can review from a phone browser.", lead: "Recipients open a secure link from WhatsApp or email; a Standard eSignature app install is not required.", state: "Available in the workspace", steps: ["Open the received link", "Review the document", "Complete required fields and consent prompts", "Submit the signature"] },
  "whatsapp-signing": { title: "Bring a signing link into a familiar conversation.", lead: "WhatsApp sending requires a configured organization or platform Business connection; availability depends on credentials and provider setup.", state: "Configuration dependent", steps: ["Configure WhatsApp Business credentials", "Prepare a request", "Share a signer link", "Review delivery and request status"] },
};

const industries: Record<string, { title: string; lead: string; state: string; steps: string[] }> = {
  construction: { title: "Construction & roofing", lead: "Keep estimates, work orders and completion approvals moving between office teams and the job site.", state: "Workflow examples", steps: ["Work orders and change approvals", "Safety acknowledgements", "Customer handover records"] },
  "real-estate": { title: "Real estate & property", lead: "Route leases, offers and property maintenance approvals to tenants, agents and owners. This workflow is not for sale deeds or conveyance of immovable property.", state: "Workflow examples", steps: ["Lease and offer paperwork", "Maintenance approvals", "Property handover records"] },
  manufacturing: { title: "Trading & manufacturing", lead: "Organize supplier and delivery documents that need fast review across teams.", state: "Workflow examples", steps: ["Purchase orders", "Delivery acknowledgements", "Vendor agreements"] },
  healthcare: { title: "Healthcare", lead: "Explore document workflows for service agreements and operational records. Review applicable privacy and regulatory requirements before use.", state: "Workflow examples", steps: ["Service agreements", "Internal acknowledgements", "Operational approvals"] },
  education: { title: "Education", lead: "Prepare administrative and service documents for review by staff, vendors and families.", state: "Workflow examples", steps: ["Vendor documents", "Facility approvals", "Policy acknowledgements"] },
  finance: { title: "Financial services & insurance", lead: "Structure customer and partner paperwork while selecting assurance methods appropriate to each document.", state: "Workflow examples", steps: ["Service forms", "Broker agreements", "Internal approvals"] },
  technology: { title: "Technology", lead: "Move commercial agreements and procurement documents through a traceable signing flow.", state: "Workflow examples", steps: ["Service agreements", "Procurement documents", "Partner approvals"] },
  "professional-services": { title: "Professional services", lead: "Share proposals, statements of work and client approvals from a single workspace.", state: "Workflow examples", steps: ["Proposals and scopes", "Consulting agreements", "Project handovers"] },
};

const STEP_COPY: Record<string, string> = {
  "Work orders and change approvals": "Issue site work orders and get instant client sign-off from any phone before work starts.",
  "Safety acknowledgements": "Collect timestamped worker safety briefings and site compliance signatures effortlessly.",
  "Customer handover records": "Attach live selfie and GPS proof on final project handovers with a sealed PDF certificate.",
  "Lease and offer paperwork": "Send rental agreements and offer letters for instant mobile signing with optional tenant selfie proof.",
  "Maintenance approvals": "Capture fast owner sign-off on repair quotes and vendor work orders with timestamped records.",
  "Property handover records": "Document move-in and move-out checklists with signed acknowledgements stored safely online.",
  "Purchase orders": "Route vendor POs sequentially from procurement to director approval in minutes.",
  "Delivery acknowledgements": "Verify goods received at warehouses or sites with browser-based signatures and GPS stamps.",
  "Vendor agreements": "Standardize supplier contracts with reusable templates and complete audit trails.",
  "Service agreements": "Share clear client terms and collect legally documented signatures without printing or scanning.",
  "Internal acknowledgements": "Track employee policy sign-offs across locations with instant completion records.",
  "Operational approvals": "Keep cross-team sign-offs moving fast with automatic 24-hour reminders.",
  "Vendor documents": "Onboard suppliers and contractors faster with reusable multi-signer templates.",
  "Facility approvals": "Approve maintenance requests and campus work orders digitally with full history.",
  "Policy acknowledgements": "Distribute handbooks and collect verified staff or parent signatures in one workspace.",
  "Service forms": "Collect customer consent and service agreements with SHA-256 tamper-evident PDFs.",
  "Broker agreements": "Coordinate multi-party broker and partner sign-offs in sequential or parallel order.",
  "Procurement documents": "Move high-value vendor approvals quickly with role-based permissions and audit logs.",
  "Partner approvals": "Close reseller and alliance agreements globally from any mobile or desktop browser.",
  "Proposals and scopes": "Turn accepted quotes into signed statements of work immediately via SMS, Email, or WhatsApp.",
  "Consulting agreements": "Send retainers and NDAs with reusable fields and automated follow-up reminders.",
  "Project handovers": "Confirm milestone completion with signed delivery records preserved in your workspace.",
  "Offer letters": "Send candidate offer letters via mobile link for fast, zero-app acceptance.",
  "Onboarding records": "Bundle policy acknowledgements and NDAs into one clean multi-signer packet.",
};

export function CatalogPage({ kind, slug }: { kind: "products" | "industries" | "teams"; slug: string }) {
  const item = (kind === "products" ? products[slug] : kind === "industries" ? industries[slug] : teams[slug]) as { title: string; lead: string; state: string; steps: string[] } | undefined;
  if (!item) notFound();
  const examples = item.steps;
  return <div className="v3-catalog-page">
    <section className="v3-catalog-hero"><div className="v3-catalog-shell"><div className="v3-catalog-copy"><p className="v3-overline v3-overline-light"><span/>{kind === "products" ? "Product" : kind === "industries" ? "Industry workflow" : "Team workflow"}</p><h1>{item.title}</h1><p className="v3-catalog-lede">{item.lead}</p><div className="v3-catalog-actions"><Link className="v3-button v3-button-blue" href={item.state === "Planned" || item.state === "Roadmap" ? "/contact" : "/signup"}>{item.state === "Planned" || item.state === "Roadmap" ? "Discuss the roadmap" : "Start free"}<ArrowRight size={15}/></Link><Link href="/how-it-works">See how it works <ArrowRight size={14}/></Link></div><span className="v3-catalog-status"><i/>{item.state}</span></div>
      <div className="flex w-full items-center justify-center md:justify-end">
        <Subpage3DHero
          variant={
            slug === "mobile-signing"
              ? "mobile"
              : slug === "document-editor"
              ? "editor"
              : kind === "teams"
              ? "teams"
              : kind === "products"
              ? "features"
              : "industry"
          }
          label={item.title}
        />
      </div>
    </div><div className="v3-catalog-hero-foot"><span>Standard eSignature</span><span>{item.state}</span></div></section>
    <section className="v3-catalog-story"><div className="v3-catalog-story-intro"><p className="v3-overline"><span/> A practical workflow</p><h2>From first review<br/>to a record you can find.</h2><p>Every step is built for speed, clarity, and tamper-evident proof.</p></div><ol className="v3-catalog-steps">{examples.map((step, i) => <li key={step}><span>{String(i + 1).padStart(2, "0")}</span><div><h3>{step}</h3><p>{kind === "products" && item.state === "Roadmap" ? "Planned capability — not yet available as a live self-serve integration." : STEP_COPY[step] || `Complete "${step}" with secure browser signing, optional selfie/GPS proof, and a downloadable audit PDF.`}</p></div><Check size={17}/></li>)}</ol></section>
    <section className="v3-catalog-cta"><div><p className="v3-overline v3-overline-light"><span/> See it in your workflow</p><h2>Make the next agreement easier to complete.</h2><p>Start free with 10 document credits or talk with our team about your signing workflow.</p></div><Link className="v3-button v3-button-light" href="/contact">Talk with our team <ArrowRight size={15}/></Link></section>
  </div>;
}

const teams: Record<string, { title: string; lead: string; steps: string[]; state: string }> = {
  "small-business": { title: "A straightforward signing flow for small businesses.", lead: "Prepare routine service agreements, customer approvals and vendor documents in one workspace.", steps: ["Customer agreements", "Vendor approvals", "Service handovers"], state: "Current workspace" },
  sales: { title: "Help sales agreements move from proposal to approval.", lead: "Share proposals and service terms with customers and follow signer progress.", steps: ["Proposals and quotes", "Service terms", "Customer acceptance"], state: "Current workspace" },
  hr: { title: "Keep hiring paperwork moving across locations.", lead: "Send offer letters and acknowledgements to candidates through a mobile-friendly signing link.", steps: ["Offer letters", "Policy acknowledgements", "Onboarding records"], state: "Current workspace" },
  legal: { title: "Keep signature events attached to the document record.", lead: "Prepare and track standard electronic-signature workflows with clear legal and identity boundaries.", steps: ["Agreement preparation", "Signer sequence", "Audit history"], state: "Current workspace" },
  finance: { title: "Route finance documents for review and signature.", lead: "Coordinate approvals for vendor and service documents with each signer’s action recorded.", steps: ["Supplier terms", "Service approvals", "Completion records"], state: "Current workspace" },
  procurement: { title: "Make vendor paperwork easier to follow.", lead: "Collect signatures on purchase and service documents from suppliers and internal approvers.", steps: ["Purchase orders", "Vendor agreements", "Delivery records"], state: "Current workspace" },
  operations: { title: "Move operational documents with your distributed teams.", lead: "Share work orders and handover forms with people in the field using a phone browser.", steps: ["Work instructions", "Site approvals", "Handover records"], state: "Current workspace" },
  enterprise: { title: "Start an enterprise workflow conversation.", lead: "Review team structure, document volume and rollout needs with Standard eSignature. Advanced governance and SSO are roadmap items.", steps: ["Shared organization workspace", "Team signing patterns", "Enterprise roadmap review"], state: "Enterprise inquiry" },
};

