import { NextRequest, NextResponse } from 'next/server';

const LEAGUES = [
  { code: 'idn.1', country: 'INDONESIA', name: 'Super League', flag: '🇮🇩' },
  { code: 'eng.1', country: 'INGGRIS', name: 'Premier League', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { code: 'ita.1', country: 'ITALIA', name: 'Serie A', flag: '🇮🇹' },
  { code: 'esp.1', country: 'SPANYOL', name: 'LaLiga', flag: '🇪🇸' },
  { code: 'ger.1', country: 'JERMAN', name: 'Bundesliga', flag: '🇩🇪' },
  { code: 'fra.1', country: 'PRANCIS', name: 'Ligue 1', flag: '🇫🇷' },
];

export interface MatchItem {
  id: string;
  statusType: 'in' | 'post' | 'pre';
  statusText: string;
  homeName: string;
  homeLogo: string;
  homeScore: string;
  homeRedCards: number;
  awayName: string;
  awayLogo: string;
  awayScore: string;
  awayRedCards: number;
}

export interface LeagueGroup {
  code: string;
  country: string;
  name: string;
  flag: string;
  matches: MatchItem[];
}

function formatWIBTime(isoDate: string): string {
  try {
    const dt = new Date(isoDate);
    return dt.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).replace('.', ':');
  } catch {
    return '--:--';
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  // Format tanggal YYYYMMDD (default hari ini WIB)
  const dateParam = searchParams.get('date') || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }).replace(/-/g, '');

  const results: LeagueGroup[] = await Promise.all(
    LEAGUES.map(async (lg) => {
      try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.code}/scoreboard?dates=${dateParam}`;
        const res = await fetch(url, { next: { revalidate: 30 } });
        if (!res.ok) return { ...lg, matches: [] };

        const data = await res.json();
        const events = data.events || [];

        const matches: MatchItem[] = events.map((ev: any) => {
          const comp = ev.competitions?.[0] || {};
          const competitors = comp.competitors || [];
          const home = competitors.find((c: any) => c.homeAway === 'home') || competitors[0] || {};
          const away = competitors.find((c: any) => c.homeAway === 'away') || competitors[1] || {};

          const state = comp.status?.type?.state || 'pre'; // 'pre', 'in', 'post'
          const shortDetail = comp.status?.type?.shortDetail || '';
          let statusText = formatWIBTime(ev.date);
          if (state === 'post') statusText = 'Selesai';
          else if (state === 'in') statusText = shortDetail || 'LIVE';

          // Hitung kartu merah dari details kejadian
          const details = comp.details || [];
          let homeRedCards = 0;
          let awayRedCards = 0;
          for (const d of details) {
            if (d.redCard) {
              if (d.team?.id === home.team?.id) homeRedCards++;
              if (d.team?.id === away.team?.id) awayRedCards++;
            }
          }

          return {
            id: ev.id,
            statusType: state,
            statusText,
            homeName: home.team?.shortDisplayName || home.team?.displayName || 'Home',
            homeLogo: home.team?.logo || '',
            homeScore: state === 'pre' ? '-' : String(home.score ?? '0'),
            homeRedCards,
            awayName: away.team?.shortDisplayName || away.team?.displayName || 'Away',
            awayLogo: away.team?.logo || '',
            awayScore: state === 'pre' ? '-' : String(away.score ?? '0'),
            awayRedCards,
          };
        });

        return { ...lg, matches };
      } catch {
        return { ...lg, matches: [] };
      }
    })
  );

  return NextResponse.json({
    date: dateParam,
    leagues: results.filter((g) => g.matches.length > 0),
  });
}