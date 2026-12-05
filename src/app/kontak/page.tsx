import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kontak Redaksi | Menit 90+4',
  description: 'Hubungi tim redaksi Menit 90+4 untuk masukan, koreksi data pertandingan, atau kerja sama.',
};

export default function KontakPage() {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Hubungi Kami</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        <p>
          Punya masukan, koreksi statistik pertandingan, pertanyaan seputar konten, atau penawaran kerja sama media?
          Silakan hubungi tim redaksi <strong>Menit 90+4</strong> melalui saluran resmi berikut:
        </p>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm">
          <p className="font-bold text-slate-900">Redaksi Menit 90+4</p>
          <p className="mt-2">
            Email:{' '}
            <a href="mailto:redaksi@menit904.my.id" className="font-semibold text-emerald-600 underline">
              redaksi@menit904.my.id
            </a>
          </p>
          <p className="mt-1">
            YouTube Channel:{' '}
            <a
              href="https://www.youtube.com/@Menit90plus4"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-600 underline"
            >
              Menit 90+4
            </a>
          </p>
        </div>
      </div>
    </article>
  );
}