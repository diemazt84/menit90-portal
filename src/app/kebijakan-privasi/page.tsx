import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description:
    'Kebijakan privasi, penggunaan cookie, analitik, dan layanan iklan pihak ketiga di portal Menit 90+4.',
  alternates: {
    canonical: '/kebijakan-privasi',
  },
};

export default function KebijakanPrivasiPage() {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Kebijakan Privasi (Privacy Policy)
      </h1>
      <p className="mt-2 text-xs text-slate-400">Terakhir diperbarui: Desember 2026</p>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        <p>
          Privasi pengunjung merupakan prioritas utama bagi <strong>Menit 90+4</strong>. Dokumen
          Kebijakan Privasi ini menjelaskan jenis informasi yang dikumpulkan dan dicatat oleh
          portal kami serta bagaimana kami menggunakannya.
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">1. File Log dan Analitik</h2>
        <p>
          Seperti situs web pada umumnya, Menit 90+4 menggunakan file log standar dan layanan
          analitik privasi seperti <strong>Vercel Web Analytics</strong> untuk memahami performa
          halaman, pola kunjungan secara agregat, jenis peramban, waktu akses, dan halaman
          rujukan demi meningkatkan kualitas layanan.
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">2. Cookie dan Google AdSense</h2>
        <p>
          Kami bekerja sama dengan vendor periklanan pihak ketiga termasuk{' '}
          <strong>Google AdSense</strong>. Google dan mitranya menggunakan cookie (termasuk
          cookie DART) untuk menayangkan iklan kepada pengunjung berdasarkan kunjungan sebelumnya
          ke situs ini maupun situs lain di internet.
        </p>
        <p>
          Pengunjung dapat menonaktifkan penggunaan iklan yang dipersonalisasi melalui{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-600 underline"
          >
            Pengaturan Iklan Google
          </a>
          , atau mempelajari cara Google menggunakan data dari situs mitra di{' '}
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-600 underline"
          >
            Kebijakan Periklanan Google
          </a>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">
          3. Konten Tersemat (Embedded Content)
        </h2>
        <p>
          Artikel di situs ini dapat menyertakan pemutar video tersemat dari YouTube. Konten
          tersemat dari pihak ketiga dapat menerapkan kebijakan privasi dan cookie tersendiri
          sesuai ketentuan layanan masing-masing.
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">4. Kontak</h2>
        <p>
          Jika Anda memiliki pertanyaan terkait kebijakan privasi ini, silakan hubungi kami melalui
          halaman{' '}
          <Link href="/kontak" className="font-semibold text-emerald-600 underline">
            Kontak Redaksi
          </Link>
          .
        </p>
      </div>
    </article>
  );
}