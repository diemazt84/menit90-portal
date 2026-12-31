import type { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import LiveScoreWidget from '@/components/LiveScoreWidget';
import { Calendar, Clock, PlayCircle, ArrowRight } from 'lucide-react';

interface HomeProps {
  searchParams: Promise<{ category?: string }>;
}

interface HomeArticle {
  id: number | string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string;
  thumbnail_url: string | null;
  youtube_video_id: string | null;
  created_at: string;
  read_time: string;
}

type HomeArticleRow = Omit<HomeArticle, 'read_time'> & {
  content: string | null;
};

const CATEGORY_ORDER = [
  'Semua',
  'Liga Inggris',
  'Liga Indonesia',
  'Liga Champions',
  'Timnas',
  'Liga Spanyol',
  'Liga Italia',
  'Liga Jerman',
  'Liga Prancis',
  'Bursa Transfer',
  'Ragam',
];

function estimateReadTime(text?: string | null): string {
  if (!text) return '2 mnt baca';
  const cleaned = text.replace(/[#*_`>[\]()]/g, ' ').trim();
  if (!cleaned) return '2 mnt baca';
  const words = cleaned.split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} mnt baca`;
}

const getCachedPublishedArticles = unstable_cache(
  async (): Promise<HomeArticle[]> => {
    const { data, error } = await supabase
      .from('articles')
      .select(
        'id, slug, title, excerpt, category, thumbnail_url, youtube_video_id, created_at, content'
      )
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(60);

    if (error) {
      throw new Error(error.message);
    }

    // Hitung estimasi waktu baca lalu buang kolom content sebelum disimpan ke Data Cache
    return ((data || []) as HomeArticleRow[]).map(({ content, ...article }) => ({
      ...article,
      read_time: estimateReadTime(content),
    }));
  },
  ['home-published-articles-v2'],
  { revalidate: 3600 }
);

export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
  const params = await searchParams;
  const rawCategory = params.category?.trim();
  const isFiltered = Boolean(rawCategory && rawCategory !== 'Semua');
  const isKnownCategory = Boolean(
    isFiltered && rawCategory && CATEGORY_ORDER.includes(rawCategory)
  );

  const defaultTitle = 'Menit 90+4 | Berita Sepak Bola, Analisis Taktik & Sorotan Laga';

  return {
    title: isKnownCategory ? `Berita ${rawCategory}` : { absolute: defaultTitle },
    alternates: {
      canonical: '/',
    },
    ...(isFiltered
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
  };
}

function getThumbClassName(url?: string | null): string {
  const isYoutubeThumb = Boolean(url && url.includes('img.youtube.com'));
  return isYoutubeThumb
    ? 'h-full w-full scale-[1.85] object-cover object-center transition duration-500 group-hover:scale-[1.95]'
    : 'h-full w-full object-cover object-center transition duration-500 group-hover:scale-105';
}

function formatDateID(isoDate: string, monthStyle: 'short' | 'long' = 'short'): string {
  return new Date(isoDate).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: monthStyle,
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
}

export default async function HomePage({ searchParams }: HomeProps) {
  const params = await searchParams;
  const selectedCategory = params.category?.trim();

  let allArticles: HomeArticle[] = [];
  let loadFailed = false;

  try {
    allArticles = await getCachedPublishedArticles();
  } catch (err) {
    console.error('Gagal memuat daftar artikel beranda:', err);
    loadFailed = true;
  }

  const presentCategories = new Set(
    allArticles.map((item) => item.category).filter((cat): cat is string => Boolean(cat))
  );
  const extraCategories = Array.from(presentCategories).filter(
    (cat) => !CATEGORY_ORDER.includes(cat)
  );
  const visibleCategories = [
    'Semua',
    ...CATEGORY_ORDER.slice(1).filter((cat) => presentCategories.has(cat)),
    ...extraCategories,
  ];

  const isFiltering = Boolean(selectedCategory && selectedCategory !== 'Semua');
  const list = isFiltering
    ? allArticles.filter((item) => item.category === selectedCategory).slice(0, 24)
    : allArticles.slice(0, 24);

  const hero = list[0];
  const rest = list.slice(1);

  return (
    <div className="space-y-8">
      {/* Filter Kategori Liga (hanya menampilkan kategori yang sudah berisi artikel) */}
      {visibleCategories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {visibleCategories.map((cat) => {
            const active = (!isFiltering && cat === 'Semua') || selectedCategory === cat;
            return (
              <Link
                key={cat}
                href={cat === 'Semua' ? '/' : `/?category=${encodeURIComponent(cat)}`}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      )}

      {loadFailed && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Maaf, berita sedang tidak dapat dimuat. Silakan coba beberapa saat lagi.
        </div>
      )}

      {!loadFailed && list.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-800">
            Belum Ada Artikel Terbit
            {isFiltering ? ` di Kategori ${selectedCategory}` : ''}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Artikel terbaru untuk kategori ini akan segera tayang.
          </p>
          {isFiltering && (
            <Link
              href="/"
              className="mt-4 inline-block rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Lihat Semua Berita
            </Link>
          )}
        </div>
      )}

      {/* Berita Utama (Hero Card) */}
      {hero && (
        <Link
          href={`/artikel/${hero.slug}`}
          className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:shadow-lg md:grid-cols-12"
        >
          <div className="relative aspect-video overflow-hidden bg-slate-900 md:col-span-7 md:aspect-auto md:min-h-[340px]">
            {hero.thumbnail_url ? (
              <img
                src={hero.thumbnail_url}
                alt={hero.title}
                fetchPriority="high"
                className={getThumbClassName(hero.thumbnail_url)}
              />
            ) : (
              <div className="flex h-64 items-center justify-center text-slate-500">Menit 90+4</div>
            )}
            {hero.youtube_video_id && (
              <span className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-red-600/95 px-3 py-1 text-xs font-bold text-white shadow-md backdrop-blur-sm">
                <PlayCircle className="h-3.5 w-3.5" /> Video Shorts Tersedia
              </span>
            )}
          </div>

          <div className="flex flex-col justify-center p-6 md:col-span-5 md:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                {hero.category}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                {formatDateID(hero.created_at, 'short')}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {hero.read_time}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold leading-snug text-slate-900 transition group-hover:text-emerald-600">
              {hero.title}
            </h1>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
              {hero.excerpt}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 transition group-hover:gap-2.5">
              Baca Analisis Lengkap <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      )}

      {/* Banner Promo YouTube Shorts (aktifkan <AdBanner /> kembali setelah AdSense disetujui) */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-4 text-white shadow-sm sm:flex-row">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <PlayCircle className="hidden h-7 w-7 shrink-0 text-red-500 sm:block" />
          <p className="text-sm font-semibold">
            Tonton Cuplikan & Analisis Singkat di{' '}
            <span className="text-emerald-400">YouTube Shorts Menit 90+4</span>
          </p>
        </div>
        <a
          href="https://www.youtube.com/@menit90plus4"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg bg-red-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700"
        >
          Subscribe
        </a>
      </div>

      {/* Widget Live Score & Jadwal */}
      <LiveScoreWidget />

      {/* Grid Artikel Terbaru */}
      {rest.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Berita & Ulasan Terbaru</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => (
              <Link
                key={item.id}
                href={`/artikel/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-video overflow-hidden bg-slate-900">
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      loading="lazy"
                      className={getThumbClassName(item.thumbnail_url)}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-500">
                      Menit 90+4
                    </div>
                  )}
                  <span className="absolute left-3 top-3 z-10 rounded bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400 backdrop-blur-sm">
                    {item.category}
                  </span>
                  {item.youtube_video_id && (
                    <span className="absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md transition group-hover:scale-110 group-hover:bg-red-600 group-hover:text-white">
                      <PlayCircle className="h-4 w-4" />
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 group-hover:text-emerald-600">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                    {item.excerpt}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                    <span>{formatDateID(item.created_at, 'long')}</span>
                    <span>{item.read_time}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}