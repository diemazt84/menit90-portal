import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Analytics } from '@vercel/analytics/next';

const inter = Inter({ subsets: ['latin'] });

const RAW_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://menit90plus4.my.id';
const SITE_URL = RAW_SITE_URL.trim().replace(/\/+$/, '');
const IS_PRODUCTION = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === 'production'
  : process.env.NODE_ENV === 'production';

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: './',
  },
  title: {
    default: 'Menit 90+4 | Berita Sepak Bola, Analisis Taktik & Sorotan Laga',
    template: '%s | Menit 90+4',
  },
  description:
    'Portal berita sepak bola terkini, ulasan pertandingan Liga Inggris, Liga Indonesia, Liga Champions, Timnas, Liga Spanyol, Liga Italia, Liga Jerman, dan Liga Prancis.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Menit 90+4',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: SITE_URL,
    siteName: 'Menit 90+4',
    title: 'Menit 90+4 | Berita Sepak Bola, Analisis Taktik & Sorotan Laga',
    description:
      'Portal berita sepak bola terkini, ulasan pertandingan Liga Inggris, Liga Indonesia, Liga Champions, Timnas, Liga Spanyol, Liga Italia, Liga Jerman, dan Liga Prancis.',
  },
  robots: {
    index: IS_PRODUCTION,
    follow: IS_PRODUCTION,
    googleBot: {
      index: IS_PRODUCTION,
      follow: IS_PRODUCTION,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4638062012013108"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body
        className={`${inter.className} flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased`}
      >
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}