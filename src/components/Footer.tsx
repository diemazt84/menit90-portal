import Link from 'next/link';
import { Tv } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <p>© {new Date().getFullYear()} Menit 90+4. Portal Berita &amp; Analisis Sepak Bola.</p>
        <nav className="flex flex-wrap items-center justify-center gap-5 font-medium text-slate-600">
          <Link href="/tentang-kami" className="transition hover:text-emerald-600">
            Tentang Kami
          </Link>
          <Link href="/kebijakan-privasi" className="transition hover:text-emerald-600">
            Kebijakan Privasi
          </Link>
          <Link href="/disclaimer" className="transition hover:text-emerald-600">
            Disclaimer
          </Link>
          <Link href="/kontak" className="transition hover:text-emerald-600">
            Kontak
          </Link>
          <a
            href="https://www.youtube.com/@menit90plus4"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-bold text-red-600 transition hover:text-red-500"
          >
            <Tv className="h-3.5 w-3.5" />
            YouTube
          </a>
        </nav>
      </div>
    </footer>
  );
}