import { connection } from "next/server";
import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/ui/smooth-scroll/SmoothScroll";
import { ToastContainer } from "@/components/ui/toast/Toast";

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Mac EstudiOS",
  description: "Sistema de gestión y cotizaciones premium para Mac Estudios",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();

  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${hankenGrotesk.variable} ${hankenGrotesk.className} antialiased`}
        suppressHydrationWarning
      >
        {/* 
          FIXED ROOT LAYERING STRATEGY:
          Separates fixed elements (Portals) from the scrollable/animated app content.
          This prevents transforms on #app-root (from Lenis or GSAP) from breaking 
          position: fixed on Android/Mobile.
        */}
        <div
          id="fixed-layer"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            pointerEvents: 'none',
            overflow: 'hidden'
          }}
        >
          {/* Portals here will be unaffected by transforms on #app-root */}
          <div id="portal-root" style={{ width: '100%', height: '100%', pointerEvents: 'none' }} />
        </div>

        <div id="app-root" style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
          <SmoothScroll />
          <ToastContainer />
          {children}
        </div>
      </body>
    </html>
  );
}
