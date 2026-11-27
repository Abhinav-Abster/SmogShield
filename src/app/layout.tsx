import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmogShield | Winter Smog & Urban Pollution Navigator",
  description:
    "A GenAI-powered assistant helping families and communities navigate severe winter smog and urban air pollution with low-emission daily routines, indoor air quality hacks, and sustainable alternatives with clear direct impact.",
  keywords: [
    "air quality",
    "AQI",
    "SmogShield",
    "smog navigator",
    "PM2.5",
    "indoor air quality hacks",
    "low emission routines",
    "sustainable alternatives",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5, // Allows zoom up to 500% for accessibility
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9eff8" },
    { media: "(prefers-color-scheme: dark)", color: "#141722" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-clay-light dark:bg-clay-dark text-slate-900 dark:text-slate-100 antialiased font-sans transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-300"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
