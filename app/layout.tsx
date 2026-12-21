import type { Metadata } from "next";
import { Inclusive_Sans, Instrument_Serif } from "next/font/google";
import { ConsentBanner } from "@/components/ConsentBanner";
import { Footer } from "@/components/Footer";
import { FunnelFooter } from "@/components/FunnelFooter";
import { GoogleAdsTracking } from "@/components/GoogleAdsTracking";
import { Header } from "@/components/Header";
import { MetaConversionFromQuery } from "@/components/MetaConversionTracking";
import { MetaPixel } from "@/components/MetaPixel";
import { NavigationMotion } from "@/components/NavigationMotion";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteJsonLd } from "@/components/StructuredData";
import { TikTokPixel } from "@/components/TikTokPixel";
import { imageLibrary, siteConfig } from "@/data/site";
import { CONSENT_STORAGE_KEY } from "@/lib/consent";
import "./globals.css";
import "./editorial.css";

const inclusiveSans = Inclusive_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const editorialSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap"
});

const googleSiteVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();
const bingSiteVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim();
const siteVerification: Metadata["verification"] = {
  ...(googleSiteVerification ? { google: googleSiteVerification } : {}),
  ...(bingSiteVerification ? { other: { "msvalidate.01": bingSiteVerification } } : {})
};

const consentVisibilityScript = `try{var c=localStorage.getItem(${JSON.stringify(
  CONSENT_STORAGE_KEY
)});if(c==="granted"||c==="denied")document.documentElement.dataset.consentStored="true"}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domain),
  title: {
    default: "Landgut Seebühne | Hochzeitslocation am See",
    template: "%s | Landgut Seebühne"
  },
  description:
    "Naturnahe Hochzeitslocation am See in Mittelfranken: privat, herzlich und professionell begleitet.",
  applicationName: "Landgut Seebühne",
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: "Landgut Seebühne",
    url: `${siteConfig.domain}/`,
    images: [
      {
        url: `${siteConfig.domain}${imageLibrary.hero.src}`,
        width: 1920,
        height: 1280,
        alt: imageLibrary.hero.alt
      }
    ]
  },
  twitter: {
    card: "summary_large_image"
  },
  icons: {
    icon: "/images/brand/landgut-seebuehne-logo.svg"
  },
  verification: siteVerification
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="de"
      className={`${inclusiveSans.variable} ${editorialSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: consentVisibilityScript }} />
      </head>
      <body>
        <NavigationMotion />
        <a className="skip-link" href="#inhalt">
          Zum Inhalt springen
        </a>
        <GoogleAdsTracking />
        <MetaPixel />
        <TikTokPixel />
        <MetaConversionFromQuery />
        <SiteJsonLd />
        <Header />
        <main id="inhalt">{children}</main>
        <FunnelFooter><Footer /></FunnelFooter>
        <ConsentBanner />
        <ScrollReveal />
      </body>
    </html>
  );
}
