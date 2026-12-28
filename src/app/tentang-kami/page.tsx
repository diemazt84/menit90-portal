import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description:
    'Profil redaksi dan visi portal berita olahraga serta analisis pertandingan sepak bola Menit 90+4.',
  alternates: {
    canonical: '/tentang-kami',
  },
};

export default function TentangKamiPage() {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Tentang Menit 90+4</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        <p>
          <strong>Menit 90+4</strong> adalah media digital olahraga yang berfokus pada ulasan
          mendalam, statistik pertandingan, analisis taktik, serta sorotan momen krusial sepak bola
          nasional maupun internasional.
        </p>
        <p>
          Kami menyajikan rangkuman pertandingan dari berbagai kompetisi elite seperti Liga Inggris
          (Premier League), Liga Champions UEFA, Ligue 1, La Liga, Serie A, hingga Liga Indonesia
          dan kiprah Tim Nasional Indonesia dalam format artikel terstruktur yang dilengkapi data
          Match Center dan cuplikan video singkat.
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">Misi Redaksi</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Menyajikan laporan hasil pertandingan dan statistik pemain secara ringkas, objektif, dan
            mudah dipahami.
          </li>
          <li>Menghadirkan analisis taktik dan sorotan pemain kunci di setiap laga penting.</li>
          <li>
            Menjadi rujukan informasi sepak bola yang nyaman diakses di perangkat seluler maupun
            desktop.
          </li>
        </ul>

        <h2 className="pt-2 text-lg font-bold text-slate-900">Saluran & Transparansi</h2>
        <p>
          Selain portal web ini, Anda juga dapat mengikuti ulasan dan sorotan video singkat kami di
          kanal YouTube resmi{' '}
          <a
            href="https://www.youtube.com/@menit90plus4"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-600 underline hover:text-emerald-700"
          >
            Menit 90+4 (@menit90plus4)
          </a>
          . Untuk koreksi data, pertanyaan redaksi, atau informasi kebijakan situs, kunjungi
          halaman{' '}
          <Link href="/kontak" className="font-semibold text-emerald-600 underline">
            Kontak Redaksi
          </Link>
          ,{' '}
          <Link href="/disclaimer" className="font-semibold text-emerald-600 underline">
            Disclaimer
          </Link>
          , dan{' '}
          <Link href="/kebijakan-privasi" className="font-semibold text-emerald-600 underline">
            Kebijakan Privasi
          </Link>
          .
        </p>
      </div>
    </article>
  );
}