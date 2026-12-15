import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import DynamicFavicon from "@/components/DynamicFavicon";
import { WebMcpTools } from "@/components/WebMcpTools";
import { ThemeProvider } from "./contexts/ThemeContext";

const inter = Inter({ subsets: ["latin"] });

const title = "dinner time";
const description = "who’s got a table in auckland? pick a night, tell me how many and see who can fit you in.";
const origin = "https://dinner.raza.lol/";
const image = {
  url: new URL("/og.png", origin).href,
  width: 1200,
  height: 630,
  alt: "dinner time with pizza, an orange spritz, pasta, tiramisu and ramen",
};

export const viewport: Viewport = { themeColor: "#fdfbf3" };

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title,
  description,
  applicationName: title,
  authors: [{ name: "Raza" }],
  robots: { index: true, follow: true },
  alternates: { canonical: origin, types: { "text/markdown": "/index.md" } },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🍕</text></svg>",
  },
  openGraph: {
    type: "website",
    siteName: title,
    locale: "en_NZ",
    url: origin,
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider>
          <WebMcpTools />
          {children}
          <DynamicFavicon />
        </ThemeProvider>
      </body>
    </html>
  );
}
