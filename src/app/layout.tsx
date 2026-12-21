import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./auth-v3.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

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
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
