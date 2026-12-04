export const metadata = { title: 'Kebijakan Privasi' };

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-700 shadow-sm">
      <h1 className="text-2xl font-extrabold text-slate-900">Kebijakan Privasi (Privacy Policy)</h1>
      <p>
        Privasi pengunjung merupakan prioritas utama bagi <strong>Menit 90+4</strong>. Dokumen Kebijakan Privasi ini menjelaskan jenis informasi yang dikumpulkan dan dicatat oleh situs kami serta bagaimana kami menggunakannya.
      </p>
      <h2 className="pt-2 text-lg font-bold text-slate-900">Log Files & Cookies</h2>
      <p>
        Seperti situs web pada umumnya, kami menggunakan file log standar yang mencakup alamat IP, jenis browser, Penyedia Layanan Internet (ISP), cap waktu, dan halaman rujukan untuk menganalisis tren dan mengelola situs.
      </p>
      <h2 className="pt-2 text-lg font-bold text-slate-900">Google AdSense & DoubleClick DART Cookie</h2>
      <p>
        Google merupakan vendor pihak ketiga di situs kami yang menggunakan cookie (DART cookie) untuk menayangkan iklan kepada pengunjung berdasarkan kunjungan mereka ke situs kami dan situs lainnya di internet. Pengunjung dapat memilih untuk menonaktifkan penggunaan cookie DART dengan mengunjungi Kebijakan Privasi jaringan iklan dan konten Google.
      </p>
    </div>
  );
}