import { HelpCenterClient } from "./HelpCenterClient";

export const metadata = {
  title: "Help Center",
  description:
    "Guides, searchable FAQs, API & webhook documentation, and direct support for Standard eSignature.",
};

export default function HelpPage() {
  return <HelpCenterClient />;
}
