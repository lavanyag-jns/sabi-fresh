import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { metaContent } from "@/content/meta";
import "./globals.css";

const googleSans = Google_Sans({
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
  variable: "--font-google-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sabi.ng"),
  title: {
    template: metaContent.titleTemplate,
    default: metaContent.defaultTitle,
  },
  description: metaContent.description,
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    title: metaContent.defaultTitle,
    description: metaContent.description,
    url: "https://sabi.ng",
    siteName: metaContent.siteName,
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: metaContent.ogAlt,
      },
    ],
    locale: "en_NG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: metaContent.defaultTitle,
    description: metaContent.description,
    images: ["/og-image.svg"],
  },
  alternates: {
    types: {
      "text/markdown": "/llms.txt",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={googleSans.variable}>
      <body>{children}</body>
    </html>
  );
}
