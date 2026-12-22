import type { Metadata } from "next";
import { headers } from "next/headers";
import { Poppins, Amiri } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { indoPakArabic } from "@/utils/fonts/indo-pak-arabic";
import { sourceSerif } from "@/utils/fonts/source-serif-4";
import { CartProvider } from "@/components/bookstore/CartProvider";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { Footer } from "@/components/site/Footer";
import { GoogleAnalytics } from "@/components/site/GoogleAnalytics";
import { Header } from "@/components/site/Header";
import { PwaRegister } from "@/components/site/PwaRegister";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import "./globals.css";

export const dynamic = "force-dynamic";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

import { BRAND_CONFIG } from "@/config/brand";

const isStaging = process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_CONFIG.websiteUrl),
  title: {
    default: BRAND_CONFIG.seo.defaultTitle,
    template: BRAND_CONFIG.seo.titleTemplate,
  },
  description: BRAND_CONFIG.seo.defaultDescription,
  applicationName: isStaging ? `${BRAND_CONFIG.shortName} Stg` : BRAND_CONFIG.shortName,
  appleWebApp: {
    capable: true,
    title: isStaging ? `${BRAND_CONFIG.shortName} Stg` : BRAND_CONFIG.shortName,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: { url: isStaging ? "/icons/app/apple-touch-icon-staging.png" : "/icons/app/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" className={`${poppins.variable} ${amiri.variable} ${indoPakArabic.variable} ${sourceSerif.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col overflow-x-hidden font-sans" suppressHydrationWarning>
        <SessionProvider>
          <ToastProvider>
            <CartProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <WhatsAppButton />
              <PwaRegister />
              <GoogleAnalytics nonce={nonce} />
              <Analytics />
            </CartProvider>
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
