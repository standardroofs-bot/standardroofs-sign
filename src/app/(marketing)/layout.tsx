import type { Metadata } from "next";
import { MarketingShell } from "./marketing-shell";
import "./premium-v2.css";
import "./premium-v3.css";
import "./premium-v3-pages.css";
import "./v4-home.css";
import "./v5-reference.css";

export const metadata: Metadata = {
  title: { default: "Standard eSignature | Agreements that move business forward.", template: "%s | Standard eSignature" },
  description: "Create, send, sign and manage your business documents from one secure, connected workspace.",
  metadataBase: new URL("https://standardesignature.com"),
};

export default function MarketingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MarketingShell>{children}</MarketingShell>;
}
