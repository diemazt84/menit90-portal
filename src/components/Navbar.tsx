'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Tv, Newspaper, Activity, Trophy, Info, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 text-white shadow-md backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="rounded-lg bg-emerald-500 px-2.5 py-1 text-sm font-black tracking-tight text-slate-950">
            90+4
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            MENIT <span className="text-emerald-400">90+4</span>
          </span>
        </Link>

        {/* Navigasi Desktop */}
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex">
          <Link href="/" className="flex items-center gap-1.5 transition hover:text-emerald-400">
            <Newspaper className="h-4 w-4" />
            Berita
          </Link>
          <Link href="/#live-score" className="flex items-center gap-1.5 transition hover:text-emerald-400">
            <Activity className="h-4 w-4" />
            Live Score
          </Link>
          <Link href="/klasemen" className="flex items-center gap-1.5 transition hover:text-emerald-400">
            <Trophy className="h-4 w-4" />
            Klasemen
          </Link>
          <Link href="/tentang-kami" className="flex items-center gap-1.5 transition hover:text-emerald-400">
            <Info className="h-4 w-4" />
            Tentang Kami
          </Link>
        </nav>

        {/* Kanan: Tombol YouTube Shorts + Hamburger Mobile */}
        <div className="flex items-center gap-2.5">
          <a
            href="https://www.youtube.com/@menit90plus4"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-500 sm:flex"
          >
            <Tv className="h-3.5 w-3.5" />
            YouTube Shorts
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="rounded-lg border border-slate-700 p-1.5 text-slate-200 transition hover:bg-slate-800 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Dropdown Menu Mobile */}
      {mobileOpen && (
        <nav className="border-t border-slate-800 bg-slate-950 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold text-slate-200">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-800/80 hover:text-emerald-400"
            >
              <Newspaper className="h-4 w-4 text-emerald-400" />
              Berita
            </Link>
            <Link
              href="/#live-score"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-800/80 hover:text-emerald-400"
            >
              <Activity className="h-4 w-4 text-emerald-400" />
              Live Score
            </Link>
            <Link
              href="/klasemen"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-800/80 hover:text-emerald-400"
            >
              <Trophy className="h-4 w-4 text-emerald-400" />
              Klasemen
            </Link>
            <Link
              href="/tentang-kami"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-800/80 hover:text-emerald-400"
            >
              <Info className="h-4 w-4 text-emerald-400" />
              Tentang Kami
            </Link>
            <a
              href="https://www.youtube.com/@menit90plus4"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white"
            >
              <Tv className="h-4 w-4" />
              Tonton YouTube Shorts
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}