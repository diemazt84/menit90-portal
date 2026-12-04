export const metadata = { title: 'Kontak Redaksi' };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-extrabold text-slate-900">Hubungi Redaksi</h1>
      <p className="mt-4 leading-relaxed text-slate-700">
        Kami terbuka terhadap masukan pembaca, koreksi berita, kerja sama media, maupun pertanyaan seputar periklanan.
      </p>
      <div className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-700">
        <p><strong>Email Redaksi & Kerja Sama:</strong> redaksi@menit90plus4.com</p>
        <p className="mt-2"><strong>Jam Operasional:</strong> Senin – Minggu, 08.00 – 22.00 WIB</p>
      </div>
    </div>
  );
}