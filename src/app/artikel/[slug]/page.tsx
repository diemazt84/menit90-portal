import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { supabase, Article } from '@/lib/supabase';
import AdBanner from '@/components/AdBanner';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import MatchCenter from '@/components/MatchCenter';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { data } = await supabase.from('articles').select('title, excerpt').eq('slug', slug).single();
  if (!data) return { title: 'Artikel Tidak Ditemukan' };
  return {
    title: data.title,
    description: data.excerpt || data.title,
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { data: article } = await supabase.from('articles').select('*').eq('slug', slug).single();

  if (!article) {
    notFound();
  }

  const item = article as Article;

  const { data: related } = await supabase
    .from('articles')
    .select('id, slug, title, category, thumbnail_url, created_at')
    .eq('status', 'published')
    .neq('id', item.id)
    .order('created_at', { ascending: false })
    .limit(4);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Kolom Artikel Utama */}
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-emerald-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
        </Link>

        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="rounded-md bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            {item.category}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(item.created_at).toLocaleDateString('id-ID', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

        <h1 className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
          {item.title}
        </h1>

        {item.excerpt && (
          <p className="mt-4 rounded-r-xl border-l-4 border-emerald-500 bg-slate-50 p-4 text-sm font-medium leading-relaxed text-slate-700">
            {item.excerpt}
          </p>
        )}

        {/* Thumbnail / Foto Utama Artikel */}
        {item.thumbnail_url && (
          <div className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
            <img
              src={item.thumbnail_url}
              alt={item.title}
              className="max-h-[450px] w-full object-cover"
            />
          </div>
        )}

        {/* Slot Iklan Atas Artikel */}
        <AdBanner format="horizontal" label="Advertisement" />

        {/* Embed Video YouTube Shorts 9:16 jika tersedia */}
        {item.youtube_video_id && (
          <div className="my-8 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
            <span className="mb-3 text-xs font-bold uppercase tracking-widest text-emerald-400">
              Sorotan Video Singkat (YouTube Shorts)
            </span>
            <div className="aspect-[9/16] w-full max-w-[315px] overflow-hidden rounded-xl shadow-lg">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${item.youtube_video_id}`}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {/* Match Center Interaktif (Skor, Timeline, Lineup Lapangan, Stats) */}
        {item.match_data && <MatchCenter data={item.match_data} />}

        {/* Isi Artikel Markdown + Tabel Statistik */}
        <div className="prose prose-slate max-w-none leading-relaxed prose-headings:mt-8 prose-headings:border-b prose-headings:border-slate-100 prose-headings:pb-2 prose-headings:font-extrabold prose-headings:text-slate-900 prose-p:my-4 prose-p:text-slate-700 prose-li:my-1 prose-blockquote:border-emerald-500 prose-blockquote:bg-emerald-50/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
        </div>

        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
            <Tag className="h-4 w-4 text-slate-400" />
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Slot Iklan Bawah Artikel */}
        <AdBanner format="rectangle" label="Advertisement" />
      </article>

      {/* Sidebar Kanan */}
      <aside className="lg:col-span-4">
        <div className="sticky top-24 space-y-6">
          <AdBanner format="rectangle" label="Sponsored" />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 border-b border-slate-100 pb-3 text-base font-extrabold text-slate-900">
              Ulasan Lainnya
            </h3>
            <div className="space-y-4">
              {(related || []).map((rel) => (
                <Link key={rel.id} href={`/artikel/${rel.slug}`} className="group flex gap-3">
                  {rel.thumbnail_url && (
                    <img
                      src={rel.thumbnail_url}
                      alt={rel.title}
                      className="h-16 w-24 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <span className="text-[10px] font-bold uppercase text-emerald-600">{rel.category}</span>
                    <h4 className="line-clamp-2 text-xs font-bold leading-snug text-slate-800 group-hover:text-emerald-600">
                      {rel.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}