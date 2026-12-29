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

interface ApiFootballFixture {
  fixture?: {
    id?: number;
    date?: string;
    status?: {
      short?: string;
      elapsed?: number | null;
    };
  };
  teams?: {
    home?: { name?: string; logo?: string };
    away?: { name?: string; logo?: string };
  };
  goals?: {
    home?: number | null;
    away?: number | null;
  };
}

interface EspnStat {
  name?: string;
  displayValue?: string;
}

interface EspnCompetitor {
  homeAway?: string;
  score?: string;
  team?: {
    shortDisplayName?: string;
    displayName?: string;
    logo?: string;
  };
  statistics?: EspnStat[];
}

interface EspnEvent {
  id?: string | number;
  date?: string;
  status?: {
    displayClock?: string;
    type?: {
      state?: string;
    };
  };
  competitions?: Array<{
    competitors?: EspnCompetitor[];
  }>;
}

const ESPN_LEAGUES = [
  { code: 'eng.1', country: 'Inggris', name: 'Premier League', flag: 'ENG' },
  { code: 'ita.1', country: 'Italia', name: 'Serie A', flag: 'ITA' },
  { code: 'esp.1', country: 'Spanyol', name: 'La Liga', flag: 'ESP' },
  { code: 'ger.1', country: 'Jerman', name: 'Bundesliga', flag: 'GER' },
  { code: 'fra.1', country: 'Prancis', name: 'Ligue 1', flag: 'FRA' },
  { code: 'ned.1', country: 'Belanda', name: 'Eredivisie', flag: 'NED' },
];

function formatDateWibCompact(dateInput: Date | string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(typeof dateInput === 'string' ? new Date(dateInput) : dateInput)
    .replace(/-/g, '');
}

function getTodayWibCompact(): string {
  return formatDateWibCompact(new Date());
}

function compactToUtcMs(compact: string): number {
  const y = Number(compact.slice(0, 4));
  const m = Number(compact.slice(4, 6)) - 1;
  const d = Number(compact.slice(6, 8));
  return Date.UTC(y, m, d);
}

function formatDateDashed(compact: string): string {
  return `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
}

function getEspnQueryDates(dateCompact: string): [string, string] {
  const baseMs = compactToUtcMs(dateCompact);
  const prev = new Date(baseMs - 86_400_000).toISOString().slice(0, 10).replace(/-/g, '');
  return [prev, dateCompact];
}

async function fetchLigaIndonesia(
  dateCompact: string,
  revalidateSeconds: number
): Promise<LeagueGroup | null> {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) return null;

  try {
    const dateDashed = formatDateDashed(dateCompact);
    const url = `https://v3.football.api-sports.io/fixtures?league=274&season=2026&date=${dateDashed}&timezone=Asia/Jakarta`;

    const res = await fetch(url, {
      headers: { 'x-apisports-key': apiKey },
      next: { revalidate: Math.max(300, revalidateSeconds) },
    });

    if (!res.ok) return null;
    const data = (await res.json()) as { response?: ApiFootballFixture[] };
    const fixtures = data.response || [];
    if (fixtures.length === 0) return null;

    const matches: MatchItem[] = fixtures.map((fx) => {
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
        const dt = fx.fixture?.date ? new Date(fx.fixture.date) : new Date();
        statusText = dt.toLocaleTimeString('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
        });
      }

      return {
        id: `idn-${fx.fixture?.id ?? 'unknown'}`,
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
  const todayCompact = getTodayWibCompact();
  const rawDate = (searchParams.get('date') || '').trim();
  const dateCompact = rawDate || todayCompact;

  if (!/^\d{8}$/.test(dateCompact)) {
    return NextResponse.json(
      { leagues: [], error: 'Format tanggal tidak valid.' },
      { status: 400, headers: { 'Cache-Control': 'public, max-age=300' } }
    );
  }

  const diffDays = Math.round(
    (compactToUtcMs(dateCompact) - compactToUtcMs(todayCompact)) / 86_400_000
  );

  if (Math.abs(diffDays) > 7) {
    return NextResponse.json(
      { leagues: [], error: 'Tanggal di luar rentang yang didukung.' },
      { status: 400, headers: { 'Cache-Control': 'public, max-age=3600' } }
    );
  }

  // Lampau: cache 24 jam, Mendatang: 1 jam, Hari ini: 2 menit
  const espnRevalidate = diffDays < 0 ? 86400 : diffDays > 0 ? 3600 : 120;
  const cdnMaxAge = diffDays < 0 ? 3600 : diffDays > 0 ? 1800 : 60;
  const cdnSwr = diffDays < 0 ? 86400 : diffDays > 0 ? 3600 : 120;
  const [prevDate, currDate] = getEspnQueryDates(dateCompact);

  const [idnLeague, ...espnResults] = await Promise.all([
    fetchLigaIndonesia(dateCompact, espnRevalidate),
    ...ESPN_LEAGUES.map(async (lg) => {
      try {
        // Tarik tanggal H-1 dan H secara terpisah agar tidak ditolak ESPN,
        // lalu filter ketat berdasarkan tanggal WIB (Asia/Jakarta)
        const responses = await Promise.all(
          [prevDate, currDate].map(async (d) => {
            const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.code}/scoreboard?dates=${d}`;
            const res = await fetch(url, {
              next: { revalidate: espnRevalidate },
              headers: { 'User-Agent': 'Mozilla/5.0' },
            });
            if (!res.ok) return [] as EspnEvent[];
            const data = (await res.json()) as { events?: EspnEvent[] };
            return data.events || [];
          })
        );

        const seen = new Set<string>();
        const events = responses.flat().filter((ev) => {
          const id = String(ev.id ?? '');
          if (!id || seen.has(id) || !ev.date) return false;
          seen.add(id);
          return formatDateWibCompact(ev.date) === dateCompact;
        });

        const matches: MatchItem[] = events.map((ev) => {
          const comp = ev.competitions?.[0];
          const home =
            comp?.competitors?.find((c) => c.homeAway === 'home') || comp?.competitors?.[0];
          const away =
            comp?.competitors?.find((c) => c.homeAway === 'away') || comp?.competitors?.[1];
          const state = ev.status?.type?.state;

          let statusText = 'FT';
          if (state === 'pre') {
            const dt = ev.date ? new Date(ev.date) : new Date();
            statusText = dt.toLocaleTimeString('id-ID', {
              timeZone: 'Asia/Jakarta',
              hour: '2-digit',
              minute: '2-digit',
            });
          } else if (state === 'in') {
            statusText = ev.status?.displayClock || 'LIVE';
          }

          return {
            id: String(ev.id ?? ''),
            homeName: home?.team?.shortDisplayName || home?.team?.displayName || 'Home',
            awayName: away?.team?.shortDisplayName || away?.team?.displayName || 'Away',
            homeLogo: home?.team?.logo || '',
            awayLogo: away?.team?.logo || '',
            homeScore: state === 'pre' ? '-' : String(home?.score ?? '0'),
            awayScore: state === 'pre' ? '-' : String(away?.score ?? '0'),
            homeRedCards: Number(
              home?.statistics?.find((s) => s.name === 'redCards')?.displayValue || 0
            ),
            awayRedCards: Number(
              away?.statistics?.find((s) => s.name === 'redCards')?.displayValue || 0
            ),
            statusType: state === 'in' || state === 'post' ? state : 'pre',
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

  const leagues = [idnLeague, ...espnResults].filter((item): item is LeagueGroup => item !== null);

  return NextResponse.json(
    { leagues },
    {
      headers: {
        'Cache-Control': `public, s-maxage=${cdnMaxAge}, stale-while-revalidate=${cdnSwr}`,
      },
    }
  );
}