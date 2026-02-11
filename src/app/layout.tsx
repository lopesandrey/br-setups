import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * Default metadata for SEO
 */
export const metadata: Metadata = {
  title: {
    default: "BR Setups - Compartilhe seus setups de simulador",
    template: "%s | BR Setups",
  },
  description:
    "Plataforma para compartilhar e baixar setups de carros para simuladores de corrida. Encontre configurações para Assetto Corsa, iRacing, ACC e mais.",
  keywords: [
    "racing setups",
    "simulador de corrida",
    "assetto corsa",
    "iracing",
    "acc",
    "configurações",
    "setup",
    "sim racing",
  ],
  authors: [{ name: "BR Setups Community" }],
  creator: "BR Setups",
  publisher: "BR Setups",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "BR Setups",
    title: "BR Setups - Compartilhe seus setups de simulador",
    description:
      "Plataforma para compartilhar e baixar setups de carros para simuladores de corrida.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BR Setups",
    description:
      "Compartilhe e baixe setups de carros para simuladores de corrida.",
  },
};

/**
 * Viewport configuration
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a1a2e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background`}
      >
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
