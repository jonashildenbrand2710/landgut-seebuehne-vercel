import type { NextConfig } from "next";

const canonicalSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.landgut-seebuehne.de").replace(
  /\/$/,
  ""
);
const canonicalHostname = new URL(canonicalSiteUrl).hostname;

const nextConfig: NextConfig = {
  images: {
    // Der Startseiten-Hero liegt originalgetreu in 3840px vor; 2560px deckt Retina-Mobile ab,
    // ohne unnoetige 4K-Varianten an normale Endgeraete auszuliefern.
    deviceSizes: [480, 640, 750, 828, 1080, 1200, 1440, 1920, 2560],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    qualities: [60, 70, 72, 75, 85]
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable"
          }
        ]
      },
      {
        source: "/intern/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet"
          }
        ]
      },
      {
        source: "/danke-mappe",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }
        ]
      },
      {
        source: "/hochzeitsmappe/online",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0"
          },
          {
            key: "Referrer-Policy",
            value: "no-referrer"
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet"
          }
        ]
      },
      {
        source: "/api/hochzeitsmappe/zugang",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0"
          },
          {
            key: "Referrer-Policy",
            value: "no-referrer"
          }
        ]
      }
    ];
  },
  async redirects() {
    const canonicalDomainRedirects =
      canonicalHostname === "landgut-seebuehne.de"
        ? []
        : [
            {
              source: "/:path*",
              has: [
                {
                  type: "host" as const,
                  value: "landgut-seebuehne.de"
                }
              ],
              destination: `${canonicalSiteUrl}/:path*`,
              statusCode: 301
            }
          ];

    return [
      ...canonicalDomainRedirects,
      {
        source: "/besichtigungstermin-buchen",
        destination: "/termin-buchen",
        statusCode: 301
      },
      {
        source: "/preise",
        destination: "/termin-buchen",
        statusCode: 301
      },
      {
        source: "/preise-basis",
        destination: "/termin-buchen",
        statusCode: 301
      },
      {
        source: "/danke-preise",
        destination: "/termin-buchen",
        statusCode: 301
      },
      {
        source: "/intern/hochzeitsmappe-alt",
        destination: "/hochzeitsmappe",
        statusCode: 301
      },
      {
        source: "/besichtigung",
        destination: "/termin-buchen",
        statusCode: 301
      },
      {
        source: "/formular",
        destination: "/termin-buchen",
        statusCode: 301
      },
      {
        source: "/ueber-uns",
        destination: "/uber-uns",
        statusCode: 301
      },
      {
        source: "/ratgeber",
        destination: "/hochzeitsratgeber",
        statusCode: 301
      },
      {
        source: "/journal",
        destination: "/hochzeitsratgeber",
        statusCode: 301
      },
      {
        source: "/journal/:slug",
        destination: "/hochzeitsratgeber/:slug",
        statusCode: 301
      },
      {
        source: "/blog",
        destination: "/hochzeitsratgeber",
        statusCode: 301
      },
      {
        source: "/blog/:slug",
        destination: "/hochzeitsratgeber/:slug",
        statusCode: 301
      },
      {
        source: "/hochzeitslocation-mittelfranken",
        destination: "/location",
        statusCode: 301
      },
      {
        source: "/hochzeitsmappe-dornrose",
        destination: "/hochzeitsmappe",
        statusCode: 301
      },
      {
        source: "/:legacyPage(page-.+)",
        destination: "/",
        statusCode: 301
      }
    ];
  }
};

export default nextConfig;
