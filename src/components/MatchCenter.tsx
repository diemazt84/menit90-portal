'use client';

import { useState } from 'react';

export interface PlayerItem {
  number: number;
  name: string;
  photo?: string;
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
    logo?: string;
    score: number;
    rank?: string;
    color?: string;
    formation: string;
    lineup: PlayerItem[][];
    bench: PlayerItem[];
  };
  awayTeam: {
    name: string;
    shortName: string;
    logo?: string;
    score: number;
    rank?: string;
    color?: string;
    formation: string;
    lineup: PlayerItem[][];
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

function formatPitchName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName;
  const firstInitial = parts[0][0];
  const lastName = parts.slice(1).join(' ');
  return `${firstInitial}. ${lastName}`;
}

/**
 * Memastikan susunan baris pemain di lapangan selalu sesuai dengan string formasi
 * (contoh: "4-2-3-1" => [1 GK, 4 Bek, 2 DM, 3 AM/Sayap, 1 Striker]).
 */
function normalizeLineupByFormation(lineup: PlayerItem[][], formation?: string): PlayerItem[][] {
  if (!lineup || lineup.length === 0) return [];
  const flatPlayers = lineup.flat().filter(Boolean);
  if (flatPlayers.length !== 11 || !formation) return lineup;

  const counts = formation
    .trim()
    .split('-')
    .map((n) => parseInt(n, 10))
    .filter((n) => !Number.isNaN(n) && n > 0);

  const totalOutfield = counts.reduce((acc, n) => acc + n, 0);
  if (totalOutfield !== 10) return lineup;

  const rows: PlayerItem[][] = [[flatPlayers[0]]]; // Kiper (GK)
  let cursor = 1;

  for (const count of counts) {
    rows.push(flatPlayers.slice(cursor, cursor + count));
    cursor += count;
  }

  return rows;
}

function TeamBadge({
  logo,
  shortName,
  name,
  color,
  size = 'lg',
}: {
  logo?: string;
  shortName: string;
  name: string;
  color: string;
  size?: 'sm' | 'lg';
}) {
  const [imgError, setImgError] = useState(false);
  const hasLogo = Boolean(logo) && !imgError;

  const sizeClasses =
    size === 'lg'
      ? 'h-14 w-14 text-sm sm:h-16 sm:w-16 sm:text-base'
      : 'h-10 w-10 text-xs';

  if (hasLogo) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 p-1.5 shadow-lg ${sizeClasses}`}
      >
        <img
          src={logo}
          alt={name}
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border-2 border-white/25 font-black text-white shadow-lg ${sizeClasses}`}
      style={{ backgroundColor: color }}
    >
      {shortName}
    </div>
  );
}

function PlayerNode({ player, teamColor }: { player: PlayerItem; teamColor: string }) {
  const [imgError, setImgError] = useState(false);
  const hasPhoto = Boolean(player.photo) && !imgError;

  return (
    <div className="z-10 flex w-[68px] flex-col items-center text-center sm:w-[92px]">
      <div className="relative flex flex-col items-center">
        {hasPhoto ? (
          <div className="h-11 w-11 overflow-hidden rounded-full border-2 border-white/95 bg-slate-900 shadow-lg ring-1 ring-black/25 sm:h-12 sm:w-12">
            <img
              src={player.photo}
              alt={player.name}
              onError={() => setImgError(true)}
              className="h-full w-full scale-105 object-cover object-top"
            />
          </div>
        ) : (
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/90 text-xs font-extrabold text-white shadow-lg sm:h-12 sm:w-12"
            style={{ backgroundColor: teamColor }}
          >
            {player.number}
          </div>
        )}

        {player.subOut && (
          <span
            title={`Diganti menit ${player.subOut}`}
            className="absolute -left-1.5 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-white/40 bg-rose-600 text-[9px] font-bold text-white shadow"
          >
            ↓
          </span>
        )}

        {player.yellowCard && (
          <span className="absolute -right-1 -top-1 h-3.5 w-2.5 rounded-[2px] border border-black/30 bg-amber-400 shadow" />
        )}
        {player.redCard && (
          <span className="absolute -right-1 -top-1 h-3.5 w-2.5 rounded-[2px] border border-black/30 bg-rose-600 shadow" />
        )}

        {player.goal && (
          <span className="absolute -right-2 bottom-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] shadow ring-1 ring-black/20">
            ⚽
          </span>
        )}

        {player.rating && (
          <span
            className={`-mt-2 rounded-full px-1.5 py-[1px] text-[10px] font-extrabold leading-tight text-white shadow ring-1 ring-black/20 ${getRatingColor(
              player.rating
            )}`}
          >
            {player.rating.toFixed(1)}
          </span>
        )}
      </div>

      <span
        title={`${player.number} ${player.name}`}
        className="mt-1 max-w-full truncate rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm backdrop-blur-[1px]"
      >
        {player.number} {formatPitchName(player.name)}
      </span>
    </div>
  );
}

function BenchPlayerRow({ player }: { player: PlayerItem }) {
  const [imgError, setImgError] = useState(false);
  const hasPhoto = Boolean(player.photo) && !imgError;

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-black/25 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="relative shrink-0">
          {hasPhoto ? (
            <div className="h-8 w-8 overflow-hidden rounded-full border border-white/30 bg-slate-900">
              <img
                src={player.photo}
                alt={player.name}
                onError={() => setImgError(true)}
                className="h-full w-full scale-105 object-cover object-top"
              />
            </div>
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-slate-300">
              {player.number}
            </div>
          )}

          {player.yellowCard && (
            <span className="absolute -right-1 -top-1 h-3 w-2 rounded-[2px] border border-black/30 bg-amber-400 shadow" />
          )}
          {player.redCard && (
            <span className="absolute -right-1 -top-1 h-3 w-2 rounded-[2px] border border-black/30 bg-rose-600 shadow" />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate font-bold text-white">
            #{player.number} {player.name}
          </p>
          <p className="text-[11px] text-emerald-400">
            {player.subIn ? (
              `↑ ${player.subIn}`
            ) : (
              <span className="text-slate-400">{player.position || 'Cadangan'}</span>
            )}
          </p>
        </div>
      </div>

      {player.rating && (
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white ${getRatingColor(
            player.rating
          )}`}
        >
          {player.rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

export default function MatchCenter({ data }: { data: MatchData }) {
  const [activeTab, setActiveTab] = useState<'timeline' | 'lineups' | 'stats'>('lineups');

  if (!data || !data.homeTeam || !data.awayTeam) return null;

  const homeColor = data.homeTeam.color || '#dc2626';
  const awayColor = data.awayTeam.color || '#2563eb';

  const homeGoals = (data.timeline || []).filter((e) => e.type === 'goal' && e.team === 'home');
  const awayGoals = (data.timeline || []).filter((e) => e.type === 'goal' && e.team === 'away');

  const homeLineupRows = normalizeLineupByFormation(data.homeTeam.lineup, data.homeTeam.formation);
  const awayLineupRows = normalizeLineupByFormation(data.awayTeam.lineup, data.awayTeam.formation);

  return (
    <div className="not-prose my-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#1e1f22] text-slate-100 shadow-2xl">
      {/* Header Kompetisi */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs">
        <span className="font-semibold text-rose-300">{data.competition}</span>
        <span className="font-bold text-slate-300">{data.status || 'Full-time'}</span>
      </div>

      {/* Papan Skor Utama */}
      <div className="grid grid-cols-3 items-center px-4 py-6 text-center sm:px-8">
        {/* Tim Tuan Rumah */}
        <div className="flex flex-col items-center">
          <div className="mb-2.5">
            <TeamBadge
              logo={data.homeTeam.logo}
              shortName={data.homeTeam.shortName}
              name={data.homeTeam.name}
              color={homeColor}
              size="lg"
            />
          </div>
          <h3 className="text-sm font-extrabold text-white sm:text-base">{data.homeTeam.name}</h3>
          {data.homeTeam.rank && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
              ↑ {data.homeTeam.rank}
            </span>
          )}
        </div>

        {/* Skor */}
        <div className="flex items-center justify-center gap-4 text-3xl font-black tracking-tight text-white sm:gap-6 sm:text-5xl">
          <span>{data.homeTeam.score}</span>
          <span className="text-slate-500">-</span>
          <span>{data.awayTeam.score}</span>
        </div>

        {/* Tim Tamu */}
        <div className="flex flex-col items-center">
          <div className="mb-2.5">
            <TeamBadge
              logo={data.awayTeam.logo}
              shortName={data.awayTeam.shortName}
              name={data.awayTeam.name}
              color={awayColor}
              size="lg"
            />
          </div>
          <h3 className="text-sm font-extrabold text-white sm:text-base">{data.awayTeam.name}</h3>
          {data.awayTeam.rank && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
              — {data.awayTeam.rank}
            </span>
          )}
        </div>
      </div>

      {/* Ringkasan Pencetak Gol Terpisah per Klub (Kiri: Home | Kanan: Away) */}
      {(homeGoals.length > 0 || awayGoals.length > 0) && (
        <div className="grid grid-cols-2 gap-6 border-t border-white/10 bg-black/20 px-5 py-3 text-xs text-slate-200 sm:px-8">
          <div className="flex flex-col items-end space-y-1 text-right">
            {homeGoals.map((g, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span className="font-medium">
                  {g.player} <span className="text-slate-400">{g.minute}</span>
                </span>
                <span className="text-[11px]">⚽</span>
              </span>
            ))}
          </div>

          <div className="flex flex-col items-start space-y-1 text-left">
            {awayGoals.map((g, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span className="text-[11px]">⚽</span>
                <span className="font-medium">
                  {g.player} <span className="text-slate-400">{g.minute}</span>
                </span>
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
            className={`cursor-pointer py-3.5 text-center transition ${
              activeTab === tab
                ? 'border-b-2 border-sky-400 bg-white/5 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: TIMELINE ==================== */}
      {activeTab === 'timeline' && (
        <div className="space-y-3.5 p-5">
          <div className="flex flex-col items-center py-2 text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
              ⏱ END OF MATCH
            </span>
            <span className="mt-0.5 text-[11px] text-slate-500">90+4&apos;</span>
          </div>

          {[...(data.timeline || [])].reverse().map((ev, idx) => {
            const teamObj = ev.team === 'home' ? data.homeTeam : data.awayTeam;
            const badgeColor = ev.team === 'home' ? homeColor : awayColor;
            const titleMap = {
              goal: 'GOAL',
              yellow: 'YELLOW CARD',
              red: 'RED CARD',
              sub: 'SUBSTITUTION',
            };

            return (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-[#26282c] p-4 shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between border-b border-white/5 pb-2 text-xs font-extrabold tracking-wide">
                  <span className="flex items-center gap-2 text-slate-200">
                    {ev.type === 'goal' && '⚽'}
                    {ev.type === 'yellow' && '🟨'}
                    {ev.type === 'red' && '🟥'}
                    {ev.type === 'sub' && '⇅'}
                    {titleMap[ev.type]}
                  </span>
                  <span className="text-slate-400">{ev.minute}</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{ev.player}</p>
                    <p className="text-xs text-slate-400">{teamObj.name}</p>
                  </div>
                  <TeamBadge
                    logo={teamObj.logo}
                    shortName={teamObj.shortName}
                    name={teamObj.name}
                    color={badgeColor}
                    size="sm"
                  />
                </div>

                {ev.detail && (
                  <p className="mt-3 border-t border-white/5 pt-2.5 text-xs text-slate-300">
                    {ev.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 2: LINEUPS ==================== */}
      {activeTab === 'lineups' && (
        <div className="p-4 sm:p-5">
          <div className="overflow-hidden rounded-xl border border-emerald-950 bg-[#3d6d47] shadow-inner">
            {/* Header Home */}
            <div className="flex items-center justify-between bg-black/25 px-4 py-2.5 text-xs font-bold text-white">
              <div className="flex items-center gap-2">
                {data.homeTeam.logo ? (
                  <img src={data.homeTeam.logo} alt={data.homeTeam.name} className="h-4 w-4 object-contain" />
                ) : (
                  <span
                    className="inline-block h-3 w-3 rounded-full border border-white/50"
                    style={{ backgroundColor: homeColor }}
                  />
                )}
                <span>{data.homeTeam.name}</span>
              </div>
              <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] text-emerald-300">
                {data.homeTeam.formation}
              </span>
            </div>

            {/* Setengah Lapangan Atas (Home) */}
            <div className="relative space-y-5 border-b-2 border-white/25 px-2 py-6">
              <div className="pointer-events-none absolute left-1/2 top-0 h-20 w-44 -translate-x-1/2 border-b-2 border-x-2 border-white/20" />
              <div className="pointer-events-none absolute bottom-0 left-1/2 h-12 w-24 -translate-x-1/2 rounded-t-full border-t-2 border-x-2 border-white/20" />

              {homeLineupRows.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-around gap-1">
                  {row.map((player, pIdx) => (
                    <PlayerNode key={pIdx} player={player} teamColor={homeColor} />
                  ))}
                </div>
              ))}
            </div>

            {/* Setengah Lapangan Bawah (Away) */}
            <div className="relative space-y-5 px-2 py-6">
              <div className="pointer-events-none absolute left-1/2 top-0 h-12 w-24 -translate-x-1/2 rounded-b-full border-b-2 border-x-2 border-white/20" />
              <div className="pointer-events-none absolute bottom-0 left-1/2 h-20 w-44 -translate-x-1/2 border-t-2 border-x-2 border-white/20" />

              {[...awayLineupRows].reverse().map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-around gap-1">
                  {row.map((player, pIdx) => (
                    <PlayerNode key={pIdx} player={player} teamColor={awayColor} />
                  ))}
                </div>
              ))}
            </div>

            {/* Header Away */}
            <div className="flex items-center justify-between bg-black/25 px-4 py-2.5 text-xs font-bold text-white">
              <div className="flex items-center gap-2">
                {data.awayTeam.logo ? (
                  <img src={data.awayTeam.logo} alt={data.awayTeam.name} className="h-4 w-4 object-contain" />
                ) : (
                  <span
                    className="inline-block h-3 w-3 rounded-full border border-white/50"
                    style={{ backgroundColor: awayColor }}
                  />
                )}
                <span>{data.awayTeam.name}</span>
              </div>
              <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] text-emerald-300">
                {data.awayTeam.formation}
              </span>
            </div>
          </div>

          {/* Daftar Pemain Cadangan (Bench) */}
          <div className="mt-5 rounded-xl border border-white/10 bg-[#27292d] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-300">
              <span>{data.homeTeam.shortName}</span>
              <span>Bench</span>
              <span>{data.awayTeam.shortName}</span>
            </div>

            <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="space-y-2">
                {(data.homeTeam.bench || []).map((b, idx) => (
                  <BenchPlayerRow key={idx} player={b} />
                ))}
              </div>

              <div className="space-y-2">
                {(data.awayTeam.bench || []).map((b, idx) => (
                  <BenchPlayerRow key={idx} player={b} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: STATS ==================== */}
      {activeTab === 'stats' && (
        <div className="p-5">
          <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
            <span className="text-white">{data.homeTeam.shortName}</span>
            <span>TEAM STATS</span>
            <span className="text-white">{data.awayTeam.shortName}</span>
          </div>

          <div className="space-y-3.5 text-xs">
            {(data.stats || []).map((st, idx) => {
              const hVal = parseFloat(String(st.home).replace('%', '')) || 0;
              const aVal = parseFloat(String(st.away).replace('%', '')) || 0;
              const homeWins = hVal > aVal;
              const awayWins = aVal > hVal;

              return (
                <div key={idx} className="flex items-center justify-between py-1">
                  <span
                    className={`min-w-[44px] rounded-full px-2.5 py-1 text-center font-extrabold ${
                      homeWins ? 'bg-rose-500/85 text-white' : 'text-slate-200'
                    }`}
                  >
                    {st.home}
                  </span>
                  <span className="font-medium text-slate-300">{st.label}</span>
                  <span
                    className={`min-w-[44px] rounded-full px-2.5 py-1 text-center font-extrabold ${
                      awayWins ? 'bg-sky-500/85 text-white' : 'text-slate-200'
                    }`}
                  >
                    {st.away}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}