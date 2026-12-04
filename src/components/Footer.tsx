import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-lg font-extrabold text-white">
              <span className="rounded bg-emerald-500 px-2 py-0.5 text-xs font-black text-slate-950">
                90+4
              </span>
              MENIT 90+4
            </div>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Portal berita sepak bola modern, ulasan taktik cepat, dan sorotan pertandingan terkini dari liga-liga top dunia dan Indonesia.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-sm font-medium">
            <Link href="/about" className="transition hover:text-emerald-400">
              Tentang Kami
            </Link>
            <Link href="/contact" className="transition hover:text-emerald-400">
              Kontak
            </Link>
            <Link href="/privacy-policy" className="transition hover:text-emerald-400">
              Kebijakan Privasi
            </Link>
            <Link href="/disclaimer" className="transition hover:text-emerald-400">
              Disclaimer
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800/80 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Menit 90+4 Media. Hak Cipta Dilindungi Undang-Undang.
        </div>
      </div>
    </footer>
  );
}