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

const ESPN_LEAGUES = [
  { code: 'eng.1', country: 'Inggris', name: 'Premier League', flag: 'ENG' },
  { code: 'ita.1', country: 'Italia', name: 'Serie A', flag: 'ITA' },
  { code: 'esp.1', country: 'Spanyol', name: 'La Liga', flag: 'ESP' },
  { code: 'ger.1', country: 'Jerman', name: 'Bundesliga', flag: 'GER' },
  { code: 'fra.1', country: 'Prancis', name: 'Ligue 1', flag: 'FRA' },
  { code: 'ned.1', country: 'Belanda', name: 'Eredivisie', flag: 'NED' },
];

function formatDateDashed(dateParam: string): string {
  // Ubah YYYYMMDD -> YYYY-MM-DD (default hari ini WIB jika kosong)
  if (dateParam && dateParam.length === 8) {
    return `${dateParam.slice(0, 4)}-${dateParam.slice(4, 6)}-${dateParam.slice(6, 8)}`;
  }
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function fetchLigaIndonesia(dateParam: string): Promise<LeagueGroup | null> {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) return null;

  try {
    const dateDashed = formatDateDashed(dateParam);
    const url = `https://v3.football.api-sports.io/fixtures?league=274&season=2026&date=${dateDashed}&timezone=Asia/Jakarta`;

    const res = await fetch(url, {
      headers: { 'x-apisports-key': apiKey },
      next: { revalidate: 300 }, // cache 5 menit supaya hemat kuota 100 req/hari
    });

    if (!res.ok) return null;
    const data = await res.json();
    const fixtures = data.response || [];
    if (fixtures.length === 0) return null;

    const matches: MatchItem[] = fixtures.map((fx: any) => {
      const short = fx.fixture?.status?.short || 'NS';
      const isLive = ['1H', 'HT', '2H', 'ET', 'P', 'LIVE'].includes(short);
      const isPost = ['FT', 'AET', 'PEN'].includes(short);

      let statusType: 'pre' | 'in' | 'post' = 'pre';
      let statusText = '';

      if (isLive) {
        statusType = 'in';
        statusText = fx.fixture?.status?.elapsed ? `${fx.fixture.status.elapsed}'` : short;
      } else if (isPost) {
        statusType = 'post';
        statusText = 'FT';
      } else {
        const dt = new Date(fx.fixture?.date);
        statusText = dt.toLocaleTimeString('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
        });
      }

      return {
        id: `idn-${fx.fixture?.id}`,
        homeName: fx.teams?.home?.name || 'Home',
        awayName: fx.teams?.away?.name || 'Away',
        homeLogo: fx.teams?.home?.logo || '',
        awayLogo: fx.teams?.away?.logo || '',
        homeScore: statusType === 'pre' ? '-' : String(fx.goals?.home ?? '0'),
        awayScore: statusType === 'pre' ? '-' : String(fx.goals?.away ?? '0'),
        homeRedCards: 0,
        awayRedCards: 0,
        statusType,
        statusText,
      };
    });

    return {
      code: 'idn.1',
      country: 'Indonesia',
      name: 'BRI Super League',
      flag: 'IDN',
      matches,
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get('date') || ''; // format YYYYMMDD

  const [idnLeague, ...espnResults] = await Promise.all([
    fetchLigaIndonesia(dateParam),
    ...ESPN_LEAGUES.map(async (lg) => {
      try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.code}/scoreboard${
          dateParam ? `?dates=${dateParam}` : ''
        }`;
        const res = await fetch(url, {
          next: { revalidate: 30 },
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        if (!res.ok) return null;
        const data = await res.json();
        const events = data.events || [];

        const matches: MatchItem[] = events.map((ev: any) => {
          const comp = ev.competitions?.[0];
          const home =
            comp?.competitors?.find((c: any) => c.homeAway === 'home') ||
            comp?.competitors?.[0];
          const away =
            comp?.competitors?.find((c: any) => c.homeAway === 'away') ||
            comp?.competitors?.[1];
          const state = ev.status?.type?.state;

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
            homeRedCards: Number(
              home?.statistics?.find((s: any) => s.name === 'redCards')?.displayValue || 0
            ),
            awayRedCards: Number(
              away?.statistics?.find((s: any) => s.name === 'redCards')?.displayValue || 0
            ),
            statusType: (state === 'in' || state === 'post' ? state : 'pre') as
              | 'pre'
              | 'in'
              | 'post',
            statusText,
          };
        });

        if (matches.length === 0) return null;
        return { ...lg, matches };
      } catch {
        return null;
      }
    }),
  ]);

  const leagues = [idnLeague, ...espnResults].filter(Boolean) as LeagueGroup[];
  return NextResponse.json({ leagues });
}