import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCurrentUser } from "@/lib/auth";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Masar Careers — Jobs in the Gulf & Europe for Egyptians",
    template: "%s · Masar Careers",
  },
  description:
    "Masar matches Egyptian professionals to live Gulf vacancies with employer contacts, and provides a guided route into Europe: verified offers, hiring lists and a self-guided job-search course.",
  keywords: [
    "jobs in Gulf for Egyptians",
    "Saudi Arabia jobs",
    "UAE jobs",
    "Qatar jobs",
    "Europe jobs for Egyptians",
    "CV matching",
    "career consultancy Egypt",
  ],
  openGraph: {
    title: "Masar Careers — From Egypt to the Gulf and Europe",
    description:
      "CV-matched Gulf vacancies with employer contacts, plus a guided Europe job-search programme.",
    type: "website",
    locale: "en_EG",
    siteName: "Masar Careers",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1e3c",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} font-sans`}>
        <SiteHeader
          user={user ? { name: user.name, role: user.role } : null}
        />
        <main className="min-h-[60vh]">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
