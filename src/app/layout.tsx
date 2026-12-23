import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";
import { getStoreConfig } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStoreConfig();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: "Dollars Bijoux : bijoux personnalisés au Cameroun",
      template: `%s | ${config.brandName || SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    icons: {
      icon: "/icon.svg",
      shortcut: "/icon.svg",
      apple: "/images/logo.png",
    },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: config.brandName || SITE_NAME,
      title: "Dollars Bijoux : bijoux personnalisés au Cameroun",
      description: SITE_DESCRIPTION,
    },
    robots: {
      index: true,
      follow: true,
    },
    ...(config.gscVerification
      ? { verification: { google: config.gscVerification } }
      : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getStoreConfig();

  return (
    <html lang="fr" suppressHydrationWarning className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-white text-gray-900 min-h-screen flex flex-col antialiased selection:bg-[#c59a3f] selection:text-white"
      >
        {children}

        {config.gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${config.gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${config.gaMeasurementId}');`}
            </Script>
          </>
        )}

        {config.metaPixelId && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', '${config.metaPixelId}'); fbq('track', 'PageView');`}
          </Script>
        )}
      </body>
    </html>
  );
}
