'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Star, ChevronDown, ChevronUp, RefreshCw, Radio } from 'lucide-react';
import type { LeagueGroup } from '@/app/api/live-scores/route';

type FilterTab = 'all' | 'in' | 'post' | 'pre';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'in', label: 'LIVE' },
  { key: 'post', label: 'Selesai' },
  { key: 'pre', label: 'Jadwal' },
];

const LIVE_POLL_MS = 60_000;
const IDLE_POLL_MS = 300_000;

function getOffsetDateStr(offsetDays: number): { param: string; label: string } {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const param = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }).replace(/-/g, '');
  if (offsetDays === -1) return { param, label: 'Kemarin' };
  if (offsetDays === 0) return { param, label: 'Hari Ini' };
  if (offsetDays === 1) return { param, label: 'Besok' };
  return {
    param,
    label: now.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'short',
    }),
  };
}

export default function LiveScoreWidget() {
  const [dayOffset, setDayOffset] = useState<number>(0);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [leagues, setLeagues] = useState<LeagueGroup[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedDate = getOffsetDateStr(dayOffset);
  const selectedDateParam = selectedDate.param;

  const hasLiveMatches = leagues.some((lg) => lg.matches.some((m) => m.statusType === 'in'));
  const hasLiveRef = useRef<boolean>(false);
  const lastFetchedAtRef = useRef<number>(0);

  useEffect(() => {
    hasLiveRef.current = hasLiveMatches;
  }, [hasLiveMatches]);

  const fetchScores = useCallback(async (dateStr: string, signal?: AbortSignal) => {
    try {
      const res = await fetch(`/api/live-scores?date=${dateStr}`, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      setLeagues(Array.isArray(json.leagues) ? json.leagues : []);
      setErrorMsg(null);
      lastFetchedAtRef.current = Date.now();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setErrorMsg('Gagal memuat skor terbaru. Silakan coba beberapa saat lagi.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled || dayOffset !== 0) return;
      const delay = hasLiveRef.current ? LIVE_POLL_MS : IDLE_POLL_MS;
      timer = setTimeout(async () => {
        if (cancelled) return;
        if (document.visibilityState === 'visible') {
          await fetchScores(selectedDateParam, controller.signal);
        }
        scheduleNext();
      }, delay);
    };

    setLoading(true);
    setErrorMsg(null);
    void fetchScores(selectedDateParam, controller.signal).then(() => {
      scheduleNext();
    });

    const handleVisibility = () => {
      if (
        dayOffset === 0 &&
        document.visibilityState === 'visible' &&
        Date.now() - lastFetchedAtRef.current >= LIVE_POLL_MS
      ) {
        void fetchScores(selectedDateParam, controller.signal);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      controller.abort();
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [dayOffset, selectedDateParam, fetchScores]);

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
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterTab(tab.key)}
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
                type="button"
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

        {!loading && errorMsg && (
          <div className="flex flex-col items-center justify-center gap-2.5 py-8 text-center text-xs text-amber-300">
            <p>{errorMsg}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void fetchScores(selectedDateParam);
              }}
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-100 transition hover:bg-slate-700"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {!loading && !errorMsg && filteredLeagues.length === 0 && (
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
          !errorMsg &&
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
                    {isClosed ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronUp className="h-4 w-4" />
                    )}
                  </div>
                </div>

                {/* Baris Pertandingan */}
                {!isClosed && (
                  <div className="divide-y divide-slate-800/60">
                    {lg.matches.map((m) => {
                      const hNum = parseInt(m.homeScore, 10);
                      const aNum = parseInt(m.awayScore, 10);
                      const homeWin =
                        m.statusType === 'post' && !isNaN(hNum) && !isNaN(aNum) && hNum > aNum;
                      const awayWin =
                        m.statusType === 'post' && !isNaN(hNum) && !isNaN(aNum) && aNum > hNum;
                      const isLive = m.statusType === 'in';

                      return (
                        <div
                          key={m.id}
                          className="flex items-center justify-between px-4 py-2.5 transition hover:bg-slate-800/40"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              aria-label={`Favoritkan laga ${m.homeName} vs ${m.awayName}`}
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
                                <span className="text-xs font-medium text-slate-400">
                                  {m.statusText}
                                </span>
                              )}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {m.homeLogo ? (
                                  <img
                                    src={m.homeLogo}
                                    alt={m.homeName}
                                    width={16}
                                    height={16}
                                    loading="lazy"
                                    className="h-4 w-4 object-contain"
                                  />
                                ) : (
                                  <span className="inline-block h-4 w-4 rounded-full bg-slate-700" />
                                )}
                                <span
                                  className={`text-xs ${
                                    homeWin
                                      ? 'font-extrabold text-white'
                                      : 'font-medium text-slate-300'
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
                                  <img
                                    src={m.awayLogo}
                                    alt={m.awayName}
                                    width={16}
                                    height={16}
                                    loading="lazy"
                                    className="h-4 w-4 object-contain"
                                  />
                                ) : (
                                  <span className="inline-block h-4 w-4 rounded-full bg-slate-700" />
                                )}
                                <span
                                  className={`text-xs ${
                                    awayWin
                                      ? 'font-extrabold text-white'
                                      : 'font-medium text-slate-300'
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