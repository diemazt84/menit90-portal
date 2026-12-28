import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Kontak Redaksi',
  description:
    'Hubungi redaksi Menit 90+4 untuk masukan, koreksi data pertandingan, pertanyaan konten, atau kerja sama media.',
  alternates: {
    canonical: '/kontak',
  },
};

export default function KontakPage() {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Hubungi Kami</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        <p>
          Punya masukan, koreksi statistik pertandingan, pertanyaan seputar konten, laporan
          terkait hak cipta, atau penawaran kerja sama media? Silakan hubungi tim redaksi{' '}
          <strong>Menit 90+4</strong> melalui saluran resmi berikut:
        </p>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
          <p className="text-base font-bold text-slate-900">Redaksi Menit 90+4</p>
          <p>
            <strong>Email:</strong>{' '}
            <a
              href="mailto:diemazt84@gmail.com"
              className="font-semibold text-emerald-600 underline hover:text-emerald-700"
            >
              diemazt84@gmail.com
            </a>
          </p>
          <p>
            <strong>YouTube Channel:</strong>{' '}
            <a
              href="https://www.youtube.com/@menit90plus4"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-600 underline hover:text-emerald-700"
            >
              Menit 90+4 (@menit90plus4)
            </a>
          </p>
          <p>
            <strong>Jam Operasional:</strong> Senin – Minggu, 08.00 – 22.00 WIB
          </p>
          <p className="text-xs text-slate-500">
            Kami berupaya membalas setiap pesan dalam 1×24 jam.
          </p>
        </div>

        <p className="text-sm text-slate-600">
          Untuk informasi mengenai penggunaan data dan cookie di situs ini, silakan baca halaman{' '}
          <Link href="/kebijakan-privasi" className="font-semibold text-emerald-600 underline">
            Kebijakan Privasi
          </Link>
          .
        </p>
      </div>
    </article>
  );
}