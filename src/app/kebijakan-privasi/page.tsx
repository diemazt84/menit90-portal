import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi | Menit 90+4',
  description: 'Kebijakan privasi, penggunaan cookie, dan layanan iklan pihak ketiga di portal Menit 90+4.',
};

export default function KebijakanPrivasiPage() {
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Kebijakan Privasi (Privacy Policy)</h1>
      <p className="mt-2 text-xs text-slate-400">Terakhir diperbarui: Desember 2026</p>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
        <p>
          Privasi pengunjung merupakan prioritas utama bagi <strong>Menit 90+4</strong>. Dokumen Kebijakan Privasi ini
          menjelaskan jenis informasi yang dikumpulkan dan dicatat oleh portal kami serta bagaimana kami menggunakannya.
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">1. File Log dan Analitik</h2>
        <p>
          Seperti situs web pada umumnya, Menit 90+4 menggunakan file log standar yang mencatat alamat IP, jenis
          peramban (browser), penyedia layanan internet (ISP), tanggal dan waktu kunjungan, serta halaman rujukan untuk
          keperluan analisis tren dan pengelolaan situs.
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">2. Cookie dan Google AdSense</h2>
        <p>
          Kami bekerja sama dengan vendor periklanan pihak ketiga termasuk <strong>Google AdSense</strong>. Google
          menggunakan cookie (termasuk cookie DART) untuk menayangkan iklan kepada pengunjung berdasarkan kunjungan mereka
          ke situs ini maupun situs lain di internet.
        </p>
        <p>
          Pengunjung dapat menonaktifkan penggunaan cookie iklan yang dipersonalisasi dengan mengunjungi{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-600 underline"
          >
            Pengaturan Iklan Google
          </a>
          .
        </p>

        <h2 className="pt-2 text-lg font-bold text-slate-900">3. Konten Tersemat (Embedded Content)</h2>
        <p>
          Artikel di situs ini dapat menyertakan pemutar video tersemat dari YouTube. Konten tersemat dari situs pihak
          ketiga berperilaku sama seperti saat pengunjung membuka situs pihak ketiga tersebut secara langsung.
        </p>
      </div>
    </article>
  );
}