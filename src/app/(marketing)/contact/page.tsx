import { ContactForm } from "./contact-form";
import { PageIntro } from "../marketing-pages";
import { ShieldCheck } from "lucide-react";
export const metadata = { title: "Contact" };
export default function ContactPage() { return <><PageIntro eyebrow="Contact our team" title="Tell us what your team needs to sign." text="Ask about enterprise workflows, higher document volumes or a product question. We’ll get back to you."/><section className="site-container contact-layout"><div className="contact-aside"><h2>Enterprise conversations</h2><p>Share your volume, signing workflow and any deployment or support requirements. The team will follow up using your preferred contact details.</p><div className="contact-assurance"><span><ShieldCheck size={17}/></span><p>Your details are sent securely and used to respond to this inquiry.</p></div></div><ContactForm/></section></>; }
