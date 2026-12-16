import Script from "next/script";
import { Suspense } from "react";
import RouteTracker from "./route-tracker";

interface GoogleAnalyticsProps {
  gtmId: string | null;
  gaId: string | null;
}

export default function GoogleAnalytics({ gtmId, gaId }: GoogleAnalyticsProps) {
  if (gtmId) {
    const safeGtmId = JSON.stringify(gtmId);

    return (
      <>
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer',${safeGtmId});
          `}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
            height="0"
            width="0"
            title="Google Tag Manager"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Suspense fallback={null}>
          <RouteTracker mode="gtm" />
        </Suspense>
      </>
    );
  }

  if (gaId) {
    const safeGaId = JSON.stringify(gaId);

    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', ${safeGaId}, { send_page_view: false });
          `}
        </Script>
        <Suspense fallback={null}>
          <RouteTracker mode="ga4" />
        </Suspense>
      </>
    );
  }

  return null;
}
