import { NextResponse } from 'next/server';

export interface MatchItem {
  id: string;
  homeName: string;
  awayName: string;
  homeLogo: string;
  awayLogo: string;
  homeScore: string;
  awayScore: string;
  homeRedCards: number;
  awayRedCards: number;
  statusType: 'pre' | 'in' | 'post';
  statusText: string;
}

export interface LeagueGroup {
  code: string;
  country: string;
  name: string;
  flag: string;
  matches: MatchItem[];
}

const LEAGUES = [
  { code: 'idn.1', country: 'Indonesia', name: 'BRI Super League', flag: 'IDN' },
  { code: 'eng.1', country: 'Inggris', name: 'Premier League', flag: 'ENG' },
  { code: 'ita.1', country: 'Italia', name: 'Serie A', flag: 'ITA' },
  { code: 'esp.1', country: 'Spanyol', name: 'La Liga', flag: 'ESP' },
  { code: 'ger.1', country: 'Jerman', name: 'Bundesliga', flag: 'GER' },
  { code: 'fra.1', country: 'Prancis', name: 'Ligue 1', flag: 'FRA' },
  { code: 'ned.1', country: 'Belanda', name: 'Eredivisie', flag: 'NED' },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get('date') || ''; // format YYYYMMDD

  const results = await Promise.all(
    LEAGUES.map(async (lg) => {
      try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.code}/scoreboard${
          dateParam ? `?dates=${dateParam}` : ''
        }`;
        const res = await fetch(url, { next: { revalidate: 30 } });
        if (!res.ok) return null;
        const data = await res.json();
        const events = data.events || [];

        const matches: MatchItem[] = events.map((ev: any) => {
          const comp = ev.competitions?.[0];
          const home = comp?.competitors?.find((c: any) => c.homeAway === 'home') || comp?.competitors?.[0];
          const away = comp?.competitors?.find((c: any) => c.homeAway === 'away') || comp?.competitors?.[1];
          const state = ev.status?.type?.state; // 'pre' | 'in' | 'post'

          let statusText = 'FT';
          if (state === 'pre') {
            const dt = new Date(ev.date);
            statusText = dt.toLocaleTimeString('id-ID', {
              timeZone: 'Asia/Jakarta',
              hour: '2-digit',
              minute: '2-digit',
            });
          } else if (state === 'in') {
            statusText = ev.status?.displayClock || 'LIVE';
          } else {
            statusText = 'FT';
          }

          return {
            id: String(ev.id),
            homeName: home?.team?.shortDisplayName || home?.team?.displayName || 'Home',
            awayName: away?.team?.shortDisplayName || away?.team?.displayName || 'Away',
            homeLogo: home?.team?.logo || '',
            awayLogo: away?.team?.logo || '',
            homeScore: state === 'pre' ? '-' : String(home?.score ?? '0'),
            awayScore: state === 'pre' ? '-' : String(away?.score ?? '0'),
            homeRedCards: Number(home?.statistics?.find((s: any) => s.name === 'redCards')?.displayValue || 0),
            awayRedCards: Number(away?.statistics?.find((s: any) => s.name === 'redCards')?.displayValue || 0),
            statusType: (state === 'in' || state === 'post' ? state : 'pre') as 'pre' | 'in' | 'post',
            statusText,
          };
        });

        if (matches.length === 0) return null;
        return { ...lg, matches };
      } catch {
        return null;
      }
    })
  );

  const leagues = results.filter(Boolean) as LeagueGroup[];
  return NextResponse.json({ leagues });
}