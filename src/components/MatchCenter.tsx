'use client';

import { useState } from 'react';

export interface PlayerItem {
  number: number;
  name: string;
  rating?: number;
  goal?: boolean;
  yellowCard?: boolean;
  redCard?: boolean;
  subOut?: string;
  subIn?: string;
  position?: string;
}

export interface TimelineEvent {
  minute: string;
  team: 'home' | 'away';
  type: 'goal' | 'yellow' | 'red' | 'sub';
  player: string;
  detail?: string;
}

export interface StatRow {
  label: string;
  home: string | number;
  away: string | number;
}

export interface MatchData {
  competition: string;
  status: string;
  homeTeam: {
    name: string;
    shortName: string;
    score: number;
    rank?: string;
    color?: string;
    formation: string;
    lineup: PlayerItem[][]; // Baris dari Kiper ke Penyerang
    bench: PlayerItem[];
  };
  awayTeam: {
    name: string;
    shortName: string;
    score: number;
    rank?: string;
    color?: string;
    formation: string;
    lineup: PlayerItem[][]; // Baris dari Kiper ke Penyerang
    bench: PlayerItem[];
  };
  timeline: TimelineEvent[];
  stats: StatRow[];
}

function getRatingColor(rating?: number) {
  if (!rating) return 'bg-slate-600';
  if (rating >= 8.0) return 'bg-sky-500';
  if (rating >= 7.0) return 'bg-emerald-500';
  if (rating >= 6.0) return 'bg-amber-500';
  return 'bg-rose-500';
}

function PlayerNode({ player, teamColor }: { player: PlayerItem; teamColor: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative">
        {/* Lingkaran Jersey/Avatar */}
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/80 text-xs font-extrabold text-white shadow-md sm:h-11 sm:w-11"
          style={{ backgroundColor: teamColor }}
        >
          {player.number}
        </div>

        {/* Badge Pergantian Keluar (Panah Merah) */}
        {player.subOut && (
          <span
            title={`Diganti menit ${player.subOut}`}
            className="absolute -left-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white shadow"
          >
            ↓
          </span>
        )}

        {/* Badge Kartu Kuning / Merah */}
        {player.yellowCard && (
          <span className="absolute -right-1.5 -top-1 h-3.5 w-2.5 rounded-[2px] bg-amber-400 shadow" />
        )}
        {player.redCard && (
          <span className="absolute -right-1.5 -top-1 h-3.5 w-2.5 rounded-[2px] bg-rose-600 shadow" />
        )}

        {/* Badge Gol */}
        {player.goal && (
          <span className="absolute -right-2 bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] shadow">
            ⚽
          </span>
        )}

        {/* Rating Pemain */}
        {player.rating && (
          <span
            className={`-mt-2 inline-block rounded-full px-1.5 py-0.2 text-[10px] font-bold text-white shadow ${getRatingColor(
              player.rating
            )}`}
          >
            {player.rating.toFixed(1)}
          </span>
        )}
      </div>

      <span className="mt-1 max-w-[76px] truncate text-[11px] font-semibold text-white drop-shadow">
        {player.number} {player.name}
      </span>
    </div>
  );
}

export default function MatchCenter({ data }: { data: MatchData }) {
  const [activeTab, setActiveTab] = useState<'timeline' | 'lineups' | 'stats'>('lineups');

  if (!data || !data.homeTeam || !data.awayTeam) return null;

  const homeColor = data.homeTeam.color || '#991b1b';
  const awayColor = data.awayTeam.color || '#1e3a8a';

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#1e1f22] text-slate-100 shadow-xl">
      {/* Header Kompetisi */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-slate-400">
        <span className="font-semibold text-slate-300">{data.competition}</span>
        <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-emerald-400">
          {data.status || 'Full-time'}
        </span>
      </div>

      {/* Papan Skor Utama */}
      <div className="grid grid-cols-3 items-center px-6 py-6 text-center">
        {/* Tim Tuan Rumah */}
        <div className="flex flex-col items-center">
          <div
            className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 text-base font-black text-white shadow-inner"
            style={{ backgroundColor: homeColor }}
          >
            {data.homeTeam.shortName}
          </div>
          <h3 className="text-sm font-extrabold text-white sm:text-base">{data.homeTeam.name}</h3>
          {data.homeTeam.rank && (
            <span className="mt-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              {data.homeTeam.rank}
            </span>
          )}
        </div>

        {/* Skor */}
        <div className="flex items-center justify-center gap-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
          <span>{data.homeTeam.score}</span>
          <span className="text-slate-500">-</span>
          <span>{data.awayTeam.score}</span>
        </div>

        {/* Tim Tamu */}
        <div className="flex flex-col items-center">
          <div
            className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 text-base font-black text-white shadow-inner"
            style={{ backgroundColor: awayColor }}
          >
            {data.awayTeam.shortName}
          </div>
          <h3 className="text-sm font-extrabold text-white sm:text-base">{data.awayTeam.name}</h3>
          {data.awayTeam.rank && (
            <span className="mt-1 rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-300">
              {data.awayTeam.rank}
            </span>
          )}
        </div>
      </div>

      {/* Ringkasan Pencetak Gol Singkat */}
      {data.timeline && data.timeline.filter((e) => e.type === 'goal').length > 0 && (
        <div className="border-t border-white/10 bg-black/20 px-5 py-2.5 text-xs text-slate-300">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {data.timeline
              .filter((e) => e.type === 'goal')
              .map((g, idx) => (
                <span key={idx} className="inline-flex items-center gap-1">
                  ⚽ <strong className="text-white">{g.player}</strong> {g.minute}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Navigasi Tab (TIMELINE | LINEUPS | STATS) */}
      <div className="grid grid-cols-3 border-y border-white/10 bg-[#27292d] text-xs font-extrabold uppercase tracking-wider">
        {(['timeline', 'lineups', 'stats'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`py-3.5 text-center transition ${
              activeTab === tab
                ? 'border-b-2 border-sky-400 bg-white/5 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* KONTEN TAB 1: TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="divide-y divide-white/5 p-5">
          {(data.timeline || []).map((ev, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-3 py-3 text-xs ${
                ev.team === 'away' ? 'flex-row-reverse text-right' : 'text-left'
              }`}
            >
              <span className="w-10 shrink-0 rounded bg-white/10 py-1 text-center font-bold text-emerald-400">
                {ev.minute}
              </span>
              <span className="text-base">
                {ev.type === 'goal' && '⚽'}
                {ev.type === 'yellow' && '🟨'}
                {ev.type === 'red' && '🟥'}
                {ev.type === 'sub' && '🔄'}
              </span>
              <div>
                <p className="font-bold text-white">{ev.player}</p>
                {ev.detail && <p className="text-[11px] text-slate-400">{ev.detail}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KONTEN TAB 2: LINEUPS (LAPANGAN HIJAU + BENCH) */}
      {activeTab === 'lineups' && (
        <div className="p-4 sm:p-5">
          {/* Lapangan Hijau */}
          <div className="overflow-hidden rounded-xl border border-emerald-900/60 bg-gradient-to-b from-[#3d6b47] via-[#467a52] to-[#3d6b47]">
            {/* Header Formasi Home */}
            <div className="flex items-center justify-between bg-black/25 px-4 py-2 text-xs font-bold text-white">
              <span>{data.homeTeam.name}</span>
              <span className="rounded bg-black/40 px-2 py-0.5 text-emerald-300">
                {data.homeTeam.formation}
              </span>
            </div>

            {/* Setengah Lapangan Atas (Home: Kiper -> Penyerang) */}
            <div className="relative space-y-5 border-b border-white/25 px-2 py-6">
              {(data.homeTeam.lineup || []).map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-around gap-1">
                  {row.map((player, pIdx) => (
                    <PlayerNode key={pIdx} player={player} teamColor={homeColor} />
                  ))}
                </div>
              ))}
            </div>

            {/* Setengah Lapangan Bawah (Away: Penyerang -> Kiper) */}
            <div className="relative space-y-5 px-2 py-6">
              {[...(data.awayTeam.lineup || [])].reverse().map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-around gap-1">
                  {row.map((player, pIdx) => (
                    <PlayerNode key={pIdx} player={player} teamColor={awayColor} />
                  ))}
                </div>
              ))}
            </div>

            {/* Header Formasi Away */}
            <div className="flex items-center justify-between bg-black/25 px-4 py-2 text-xs font-bold text-white">
              <span>{data.awayTeam.name}</span>
              <span className="rounded bg-black/40 px-2 py-0.5 text-emerald-300">
                {data.awayTeam.formation}
              </span>
            </div>
          </div>

          {/* Daftar Pemain Cadangan (Bench) */}
          <div className="mt-5 rounded-xl border border-white/10 bg-[#27292d] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2 text-xs font-extrabold uppercase tracking-wider text-slate-300">
              <span>{data.homeTeam.shortName}</span>
              <span>Bench</span>
              <span>{data.awayTeam.shortName}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              {/* Bench Home */}
              <div className="space-y-2.5">
                {(data.homeTeam.bench || []).map((b, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 rounded-lg bg-black/20 p-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">
                        #{b.number} {b.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {b.subIn ? `⬆ Masuk ${b.subIn}` : b.position || 'Cadangan'}
                      </p>
                    </div>
                    {b.rating && (
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${getRatingColor(b.rating)}`}>
                        {b.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Bench Away */}
              <div className="space-y-2.5">
                {(data.awayTeam.bench || []).map((b, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 rounded-lg bg-black/20 p-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">
                        #{b.number} {b.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {b.subIn ? `⬆ Masuk ${b.subIn}` : b.position || 'Cadangan'}
                      </p>
                    </div>
                    {b.rating && (
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${getRatingColor(b.rating)}`}>
                        {b.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KONTEN TAB 3: STATS */}
      {activeTab === 'stats' && (
        <div className="space-y-4 p-5 text-xs">
          {(data.stats || []).map((st, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between font-bold text-white">
                <span>{st.home}</span>
                <span className="text-slate-400">{st.label}</span>
                <span>{st.away}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-1/2 bg-emerald-500" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}