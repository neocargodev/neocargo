import { connection } from "next/server";
import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/ui/smooth-scroll/SmoothScroll";
import { ToastContainer } from "@/components/ui/toast/Toast";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://neocargo.vercel.app'),
  title: "Neo Cargo",
  description: "Sistema de gestión y cotizaciones premium para Neo Cargo",
  icons: {
    icon: "/images/neo-cargo-isotipo-bg.jpg",
    shortcut: "/images/neo-cargo-isotipo-bg.jpg",
    apple: "/images/neo-cargo-isotipo-bg.jpg",
  },
  openGraph: {
    title: "Neo Cargo",
    description: "Sistema de gestión y cotizaciones premium para Neo Cargo",
    images: [
      {
        url: "/images/OG Image_01.jpg",
        width: 1200,
        height: 630,
        alt: "Neo Cargo",
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();

  return (
    <html lang="es" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme')||'light';document.documentElement.setAttribute('data-theme',t);if(t==='dark')document.documentElement.classList.add('dark');else document.documentElement.classList.remove('dark');}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${montserrat.variable} ${montserrat.className} antialiased`}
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
