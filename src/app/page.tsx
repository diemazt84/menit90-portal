import Link from 'next/link';
import { supabase, Article } from '@/lib/supabase';
import AdBanner from '@/components/AdBanner';
import LiveScoreWidget from '@/components/LiveScoreWidget';
import { Calendar, PlayCircle } from 'lucide-react';

interface HomeProps {
  searchParams: Promise<{ category?: string }>;
}

const CATEGORIES = [
  'Semua',
  'Liga Inggris',
  'Liga Indonesia',
  'Liga Champions',
  'Timnas',
  'Liga Spanyol',
  'Liga Italia',
  'Liga Jerman',
  'Liga Prancis',
];

function getThumbClassName(url?: string | null): string {
  const isYoutubeThumb = Boolean(url && url.includes('img.youtube.com'));
  return isYoutubeThumb
    ? 'h-full w-full scale-[1.85] object-cover object-center transition duration-300 group-hover:scale-[1.95]'
    : 'h-full w-full object-cover object-center transition duration-300 group-hover:scale-105';
}

export default async function HomePage({ searchParams }: HomeProps) {
  const params = await searchParams;
  const selectedCategory = params.category;

  let query = supabase
    .from('articles')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(24);

  if (selectedCategory && selectedCategory !== 'Semua') {
    query = query.eq('category', selectedCategory);
  }

  const { data: articles, error } = await query;
  const list: Article[] = articles || [];
  const hero = list[0];
  const rest = list.slice(1);

  return (
    <div>
      {/* Filter Kategori Mobile/Desktop */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {CATEGORIES.map((cat) => {
          const active = (!selectedCategory && cat === 'Semua') || selectedCategory === cat;
          return (
            <Link
              key={cat}
              href={cat === 'Semua' ? '/' : `/?category=${encodeURIComponent(cat)}`}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Gagal memuat berita: {error.message}
        </div>
      )}

      {!error && list.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-800">
            Belum Ada Artikel Terbit{selectedCategory && selectedCategory !== 'Semua' ? ` di Kategori ${selectedCategory}` : ''}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Jalankan bot video editor lokal Anda untuk menerbitkan berita dan video Shorts secara otomatis.
          </p>
        </div>
      )}

      {/* Berita Utama (Hero Card) */}
      {hero && (
        <Link
          href={`/artikel/${hero.slug}`}
          className="group mb-8 grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md md:grid-cols-12"
        >
          <div className="relative aspect-video overflow-hidden bg-slate-900 md:col-span-7 md:aspect-auto md:min-h-[320px]">
            {hero.thumbnail_url ? (
              <img
                src={hero.thumbnail_url}
                alt={hero.title}
                className={getThumbClassName(hero.thumbnail_url)}
              />
            ) : (
              <div className="flex h-64 items-center justify-center text-slate-500">Menit 90+4</div>
            )}
            {hero.youtube_video_id && (
              <span className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-red-600/95 px-3 py-1 text-xs font-bold text-white shadow">
                <PlayCircle className="h-3.5 w-3.5" /> Video Shorts Tersedia
              </span>
            )}
          </div>

          <div className="flex flex-col justify-center p-6 md:col-span-5 md:p-8">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                {hero.category}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(hero.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold leading-snug text-slate-900 transition group-hover:text-emerald-600">
              {hero.title}
            </h1>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{hero.excerpt}</p>
            <span className="mt-5 inline-block text-xs font-bold uppercase tracking-wider text-emerald-600">
              Baca Analisis Lengkap →
            </span>
          </div>
        </Link>
      )}

      {/* Slot Iklan Leaderboard Beranda */}
      <AdBanner format="horizontal" label="Advertisement" />

      {/* Widget Live Score & Jadwal 6 Liga */}
      <LiveScoreWidget />

      {/* Grid Artikel Terbaru */}
      {rest.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-extrabold text-slate-900">Berita & Ulasan Terbaru</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => (
              <Link
                key={item.id}
                href={`/artikel/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-video overflow-hidden bg-slate-900">
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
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
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 group-hover:text-emerald-600">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                    {item.excerpt}
                  </p>
                  <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                    {new Date(item.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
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