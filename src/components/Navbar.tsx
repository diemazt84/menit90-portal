import Link from 'next/link';
import { Tv } from 'lucide-react';

const CATEGORIES = [
  'Semua',
  'Liga Inggris',
  'Liga Indonesia',
  'Liga Champions',
  'Timnas',
  'Liga Spanyol',
  'Liga Italia',
  'Liga Jerman',
  'Liga Prancis',
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="rounded-lg bg-emerald-500 px-2.5 py-1 text-sm font-black tracking-tight text-slate-950">
            90+4
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            MENIT <span className="text-emerald-400">90+4</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-4 text-xs font-medium text-slate-300 lg:flex xl:gap-5 xl:text-sm">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={cat === 'Semua' ? '/' : `/?category=${encodeURIComponent(cat)}`}
              className="whitespace-nowrap transition hover:text-emerald-400"
            >
              {cat}
            </Link>
          ))}
        </nav>

        <a
          href="https://www.youtube.com/channel/UC992TMfKtMwAhmyplVMzVUA"
          target="_blank"
          rel="noopener noreferrer"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-red-500"
        >
          <Tv className="h-3.5 w-3.5" />
          YouTube Shorts
        </a>
      </div>
    </header>
  );
}