import { NextResponse } from 'next/server';

interface EspnStandingStat {
  name?: string;
  value?: number | string;
  displayValue?: string;
}

interface EspnStandingEntry {
  team?: {
    displayName?: string;
    shortDisplayName?: string;
    logos?: Array<{ href?: string }>;
  };
  stats?: EspnStandingStat[];
}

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

const ALLOWED_LEAGUES = new Set([
  'eng.1',
  'ita.1',
  'esp.1',
  'ger.1',
  'fra.1',
  'ned.1',
  'por.1',
  'sco.1',
  'uefa.champions',
  'uefa.europa',
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const league = (searchParams.get('league') || 'eng.1').trim().toLowerCase();

  if (!ALLOWED_LEAGUES.has(league)) {
    return NextResponse.json(
      { standings: [], error: 'Kode liga tidak didukung.' },
      { status: 400, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' } }
    );
  }

  try {
    const url = `https://site.web.api.espn.com/apis/v2/sports/soccer/${league}/standings`;
    // Gunakan cache: 'no-store' agar JSON mentah ESPN tidak ditulis ke Vercel Data Cache;
    // caching ditangani sepenuhnya oleh Edge CDN lewat header Cache-Control.
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      return NextResponse.json(
        { standings: [] },
        {
          status: 200,
          headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' },
        }
      );
    }

    const data = (await res.json()) as {
      children?: Array<{
        standings?: {
          entries?: EspnStandingEntry[];
        };
      }>;
    };
    const entries = data.children?.[0]?.standings?.entries || [];

    const standings: StandingRow[] = entries.map((entry) => {
      const getStat = (name: string) => {
        const found = entry.stats?.find((s) => s.name === name);
        return found?.value ?? found?.displayValue ?? 0;
      };

      return {
        rank: Number(getStat('rank')),
        team: entry.team?.displayName || entry.team?.shortDisplayName || '-',
        logo: entry.team?.logos?.[0]?.href || '',
        played: Number(getStat('gamesPlayed')),
        won: Number(getStat('wins')),
        draw: Number(getStat('ties')),
        lost: Number(getStat('losses')),
        gf: Number(getStat('pointsFor')),
        ga: Number(getStat('pointsAgainst')),
        gd: Number(getStat('pointDifferential')),
        points: Number(getStat('points')),
      };
    });

    standings.sort((a, b) => a.rank - b.rank);

    return NextResponse.json(
      { standings },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { standings: [] },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' },
      }
    );
  }
}