import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer | Menit 90+4',
  description: 'Sanggahan dan ketentuan penggunaan informasi di portal berita olahraga Menit 90+4.',
};

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Disclaimer</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        <p>
          Seluruh informasi yang dipublikasikan di portal <strong>Menit 90+4</strong> disajikan dengan itikad baik untuk
          tujuan informasi, edukasi, dan hiburan olahraga semata.
        </p>
        <p>
          Kami berupaya menjaga keakuratan data skor, susunan pemain, statistik pertandingan, maupun jadwal kompetisi.
          Namun demikian, Menit 90+4 tidak memberikan jaminan mutlak atas kelengkapan atau perubahan data mendadak dari
          penyelenggara resmi kompetisi.
        </p>
        <p>
          Seluruh nama klub, logo kompetisi, dan merek dagang yang disebutkan dalam artikel maupun komponen Match Center
          merupakan hak milik masing-masing pemegang hak cipta dan digunakan semata-mata untuk kepentingan pelaporan
          jurnalistik serta identifikasi tim.
        </p>
      </div>
    </article>
  );
}