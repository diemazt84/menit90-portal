'use client';

import { useEffect, useState } from 'react';
import { Star, ChevronDown, ChevronUp, RefreshCw, Radio } from 'lucide-react';
import type { LeagueGroup } from '@/app/api/live-scores/route';

function getOffsetDateStr(offsetDays: number): { param: string; label: string } {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const param = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }).replace(/-/g, '');
  if (offsetDays === -1) return { param, label: 'Kemarin' };
  if (offsetDays === 0) return { param, label: 'Hari Ini' };
  if (offsetDays === 1) return { param, label: 'Besok' };
  return {
    param,
    label: now.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' }),
  };
}

export default function LiveScoreWidget() {
  const [dayOffset, setDayOffset] = useState<number>(0);
  const [filterTab, setFilterTab] = useState<'all' | 'in' | 'post' | 'pre'>('all');
  const [leagues, setLeagues] = useState<LeagueGroup[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);

  const selectedDate = getOffsetDateStr(dayOffset);

  const fetchScores = async (dateStr: string) => {
    try {
      const res = await fetch(`/api/live-scores?date=${dateStr}`);
      const json = await res.json();
      setLeagues(json.leagues || []);
    } catch {
      // Abaikan gangguan jaringan sementara
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchScores(selectedDate.param);

    if (dayOffset === 0) {
      const interval = setInterval(() => fetchScores(selectedDate.param), 45000);
      return () => clearInterval(interval);
    }
  }, [dayOffset, selectedDate.param]);

  const toggleCollapse = (code: string) => {
    setCollapsed((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const toggleFav = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredLeagues = leagues
    .map((lg) => ({
      ...lg,
      matches: lg.matches.filter((m) => (filterTab === 'all' ? true : m.statusType === filterTab)),
    }))
    .filter((lg) => lg.matches.length > 0);

  return (
    <section
      id="live-score"
      className="mb-8 scroll-mt-20 overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1622] text-slate-100 shadow-lg"
    >
      {/* Header Bar & Filter Tab */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0f1e2e] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Live Score & Jadwal Liga
          </h2>
        </div>

        {/* Filter Status */}
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {[
            { key: 'all', label: 'Semua' },
            { key: 'in', label: 'LIVE' },
            { key: 'post', label: 'Selesai' },
            { key: 'pre', label: 'Jadwal' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterTab(tab.key as any)}
              className={`rounded-md px-2.5 py-1 transition ${
                filterTab === tab.key
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Navigasi Tanggal */}
        <div className="flex items-center gap-1 text-xs">
          {[-1, 0, 1].map((offset) => {
            const d = getOffsetDateStr(offset);
            return (
              <button
                key={offset}
                onClick={() => setDayOffset(offset)}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  dayOffset === offset
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-800/70 text-slate-400 hover:text-white'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Liga & Pertandingan (Scrollable) */}
      <div className="max-h-[420px] divide-y divide-slate-800/80 overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400">
            <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
            Memuat skor pertandingan terbaru...
          </div>
        )}

        {!loading && filteredLeagues.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2.5 py-8 text-center text-xs text-slate-400">
            <p>Tidak ada jadwal atau hasil pertandingan pada filter tanggal ini.</p>
            {dayOffset === 0 && (
              <button
                type="button"
                onClick={() => {
                  setFilterTab('all');
                  setDayOffset(1);
                }}
                className="rounded-lg bg-sky-600/20 px-3 py-1.5 text-xs font-bold text-sky-400 transition hover:bg-sky-600/30"
              >
                Lihat Jadwal Besok →
              </button>
            )}
          </div>
        )}

        {!loading &&
          filteredLeagues.map((lg) => {
            const isClosed = Boolean(collapsed[lg.code]);
            return (
              <div key={lg.code}>
                {/* Header Liga */}
                <div
                  onClick={() => toggleCollapse(lg.code)}
                  className="sticky top-0 z-10 flex cursor-pointer items-center justify-between bg-[#13263a] px-4 py-2 transition hover:bg-[#183049]"
                >
                  <div className="flex items-center gap-2.5">
                    <Star
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFav(lg.code);
                      }}
                      className={`h-4 w-4 ${
                        favorites[lg.code] ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-emerald-400">
                      {lg.flag}
                    </span>
                    <span className="text-xs font-extrabold tracking-wide text-white">
                      {lg.country}: <span className="font-semibold text-slate-200">{lg.name}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-300">
                    <span className="text-[11px] font-medium text-sky-300 underline decoration-sky-500/50">
                      {lg.matches.length} Laga
                    </span>
                    {isClosed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                  </div>
                </div>

                {/* Baris Pertandingan */}
                {!isClosed && (
                  <div className="divide-y divide-slate-800/60">
                    {lg.matches.map((m) => {
                      const hNum = parseInt(m.homeScore, 10);
                      const aNum = parseInt(m.awayScore, 10);
                      const homeWin = m.statusType === 'post' && !isNaN(hNum) && !isNaN(aNum) && hNum > aNum;
                      const awayWin = m.statusType === 'post' && !isNaN(hNum) && !isNaN(aNum) && aNum > hNum;
                      const isLive = m.statusType === 'in';

                      return (
                        <div
                          key={m.id}
                          className="flex items-center justify-between px-4 py-2.5 transition hover:bg-slate-800/40"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => toggleFav(m.id)}
                              className="text-slate-500 hover:text-amber-400"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  favorites[m.id] ? 'fill-amber-400 text-amber-400' : ''
                                }`}
                              />
                            </button>

                            <div className="w-14 text-center">
                              {isLive ? (
                                <span className="inline-flex items-center gap-1 rounded bg-red-600/20 px-1.5 py-0.5 text-[11px] font-bold text-red-400">
                                  <Radio className="h-3 w-3 animate-pulse" />
                                  {m.statusText}
                                </span>
                              ) : (
                                <span className="text-xs font-medium text-slate-400">{m.statusText}</span>
                              )}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {m.homeLogo ? (
                                  <img src={m.homeLogo} alt={m.homeName} className="h-4 w-4 object-contain" />
                                ) : (
                                  <span className="inline-block h-4 w-4 rounded-full bg-slate-700" />
                                )}
                                <span
                                  className={`text-xs ${
                                    homeWin ? 'font-extrabold text-white' : 'font-medium text-slate-300'
                                  }`}
                                >
                                  {m.homeName}
                                </span>
                                {m.homeRedCards > 0 && (
                                  <span
                                    title="Kartu Merah"
                                    className="inline-block h-3 w-2 rounded-[2px] bg-red-600"
                                  />
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {m.awayLogo ? (
                                  <img src={m.awayLogo} alt={m.awayName} className="h-4 w-4 object-contain" />
                                ) : (
                                  <span className="inline-block h-4 w-4 rounded-full bg-slate-700" />
                                )}
                                <span
                                  className={`text-xs ${
                                    awayWin ? 'font-extrabold text-white' : 'font-medium text-slate-300'
                                  }`}
                                >
                                  {m.awayName}
                                </span>
                                {m.awayRedCards > 0 && (
                                  <span
                                    title="Kartu Merah"
                                    className="inline-block h-3 w-2 rounded-[2px] bg-red-600"
                                  />
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1 pr-2 text-right font-mono text-xs">
                            <div
                              className={`${
                                isLive
                                  ? 'font-bold text-red-400'
                                  : homeWin
                                  ? 'font-extrabold text-white'
                                  : 'font-semibold text-slate-300'
                              }`}
                            >
                              {m.homeScore}
                            </div>
                            <div
                              className={`${
                                isLive
                                  ? 'font-bold text-red-400'
                                  : awayWin
                                  ? 'font-extrabold text-white'
                                  : 'font-semibold text-slate-300'
                              }`}
                            >
                              {m.awayScore}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </section>
  );
}