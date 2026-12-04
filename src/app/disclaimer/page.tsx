export const metadata = { title: 'Disclaimer' };

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-sm leading-relaxed text-slate-700 shadow-sm">
      <h1 className="text-2xl font-extrabold text-slate-900">Disclaimer</h1>
      <p>
        Seluruh informasi dan analisis pertandingan yang diterbitkan di situs web <strong>Menit 90+4</strong> disajikan dengan itikad baik dan hanya untuk tujuan informasi serta hiburan olahraga semata.
      </p>
      <p>
        Menit 90+4 tidak memberikan jaminan mutlak atas kelengkapan maupun ketepatan waktu dari perubahan jadwal pertandingan resmi. Segala tindakan yang Anda ambil atas informasi yang ditemukan di situs web ini sepenuhnya merupakan tanggung jawab Anda sendiri.
      </p>
    </div>
  );
}