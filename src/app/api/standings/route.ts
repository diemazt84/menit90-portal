import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const league = searchParams.get('league') || 'eng.1';

  try {
    const url = `https://site.web.api.espn.com/apis/v2/sports/soccer/${league}/standings`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) {
      return NextResponse.json({ standings: [] }, { status: 200 });
    }
    const data = await res.json();
    const entries = data.children?.[0]?.standings?.entries || [];

    const standings = entries.map((entry: any) => {
      const getStat = (name: string) =>
        entry.stats?.find((s: any) => s.name === name)?.value ??
        entry.stats?.find((s: any) => s.name === name)?.displayValue ??
        0;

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

    standings.sort((a: any, b: any) => a.rank - b.rank);
    return NextResponse.json({ standings });
  } catch {
    return NextResponse.json({ standings: [] }, { status: 200 });
  }
}