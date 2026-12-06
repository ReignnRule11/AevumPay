import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./brand.css";

export const metadata: Metadata = {
  title: "AevumPay — Invoice Payments on QDay Aevum",
  description: "Create and settle tUSD8 invoices on QDay Aevum Testnet.",
  applicationName: "AevumPay",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "AevumPay — Invoice Payments on QDay Aevum",
    description: "Transparent, on-chain invoice settlement on QDay Aevum Testnet.",
    images: [{ url: "/aevumpay-logo.svg", width: 760, height: 220, alt: "AevumPay logo" }]
  },
  appleWebApp: { capable: true, title: "AevumPay", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }]
  }
};

export const viewport: Viewport = {
  themeColor: "#050923",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <script src="/service-worker-register.js" defer />
      </body>
    </html>
  );
}
