'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';

const LEAGUES = [
  { code: 'eng.1', label: 'Inggris', name: 'Premier League', flag: '🏴' },
  { code: 'ita.1', label: 'Italia', name: 'Serie A', flag: '🇮🇹' },
  { code: 'esp.1', label: 'Spanyol', name: 'La Liga', flag: '🇪🇸' },
  { code: 'ger.1', label: 'Jerman', name: 'Bundesliga', flag: '🇩🇪' },
  { code: 'fra.1', label: 'Prancis', name: 'Ligue 1', flag: '🇫🇷' },
  { code: 'ned.1', label: 'Belanda', name: 'Eredivisie', flag: '🇳🇱' },
  { code: 'idn.1', label: 'Indonesia', name: 'BRI Super League', flag: '🇮🇩' },
];

interface StandingRow {
  rank: number;
  team: string;
  logo: string;
  played: number;
  won: number;
  draw: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
}

export default function KlasemenPage() {
  const [activeLeague, setActiveLeague] = useState(LEAGUES[0]);
  const [rows, setRows] = useState<StandingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/standings?league=${activeLeague.code}`)
      .then((res) => res.json())
      .then((json) => setRows(json.standings || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [activeLeague]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <Trophy className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Klasemen Liga</h1>
          <p className="text-xs text-slate-500">Update klasemen terbaru 7 liga top Eropa & Indonesia</p>
        </div>
      </div>

      {/* Tab 7 Liga */}
      <div className="mb-6 flex flex-wrap gap-2">
        {LEAGUES.map((lg) => (
          <button
            key={lg.code}
            onClick={() => setActiveLeague(lg)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
              activeLeague.code === lg.code
                ? 'bg-[#0f1e2e] text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>{lg.flag}</span>
            <span>{lg.label}</span>
          </button>
        ))}
      </div>

      {/* Tabel Klasemen */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0f1e2e] px-4 py-3 text-white">
          <span className="text-sm font-bold">
            {activeLeague.flag} {activeLeague.name}
          </span>
          <span className="text-[11px] text-slate-300">Klasemen Sementara</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
            <RefreshCw className="h-4 w-4 animate-spin text-emerald-600" />
            Memuat klasemen {activeLeague.name}...
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Data klasemen {activeLeague.name} belum tersedia dari API saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 w-12 text-center">#</th>
                  <th className="px-4 py-3">Klub</th>
                  <th className="px-3 py-3 text-center">M</th>
                  <th className="px-3 py-3 text-center">Mng</th>
                  <th className="px-3 py-3 text-center">S</th>
                  <th className="px-3 py-3 text-center">K</th>
                  <th className="px-3 py-3 text-center hidden sm:table-cell">GM-GK</th>
                  <th className="px-3 py-3 text-center">SG</th>
                  <th className="px-4 py-3 text-center text-slate-900">Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.team} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 text-center font-bold text-slate-700">{row.rank}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {row.logo && (
                          <img src={row.logo} alt={row.team} className="h-5 w-5 object-contain" />
                        )}
                        <span className="font-semibold text-slate-900">{row.team}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{row.played}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{row.won}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{row.draw}</td>
                    <td className="px-3 py-3 text-center text-slate-600">{row.lost}</td>
                    <td className="px-3 py-3 text-center text-slate-500 hidden sm:table-cell">
                      {row.gf}-{row.ga}
                    </td>
                    <td className="px-3 py-3 text-center font-medium text-slate-700">
                      {row.gd > 0 ? `+${row.gd}` : row.gd}
                    </td>
                    <td className="px-4 py-3 text-center font-extrabold text-emerald-700">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}