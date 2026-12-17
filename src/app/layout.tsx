import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Standard eSignature | Agreements that move business forward.",
  description:
    "Create, send, sign and manage your business documents from one secure, connected workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

