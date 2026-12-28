import type { Metadata, Viewport } from "next";
import { Great_Vibes, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./auth-v3.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-signature",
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
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable} ${greatVibes.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
