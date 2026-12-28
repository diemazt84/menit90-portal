import type { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';

export const revalidate = 3600;

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://menit90plus4.my.id')
  .trim()
  .replace(/\/+$/, '');

// Perbarui tanggal ini setiap kali isi halaman legal diubah
const LEGAL_LAST_MOD = new Date('2026-12-28');

function toValidDate(value: string | null | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data: articles, error } = await supabase
    .from('articles')
    .select('slug, created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(1000);

  if (error) {
    console.error('Gagal memuat artikel untuk sitemap:', error.message);
  }

  const articleRows = articles || [];
  const homeLastMod = toValidDate(articleRows[0]?.created_at, LEGAL_LAST_MOD);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: homeLastMod,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/klasemen`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tentang-kami`,
      lastModified: LEGAL_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/kebijakan-privasi`,
      lastModified: LEGAL_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/disclaimer`,
      lastModified: LEGAL_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/kontak`,
      lastModified: LEGAL_LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  const seenSlugs = new Set<string>();
  const articlePages: MetadataRoute.Sitemap = [];

  for (const item of articleRows) {
    const rawSlug = typeof item.slug === 'string' ? item.slug.trim() : '';
    if (!rawSlug) continue;

    const normalizedKey = rawSlug.toLowerCase();
    if (seenSlugs.has(normalizedKey)) continue;
    seenSlugs.add(normalizedKey);

    articlePages.push({
      url: `${BASE_URL}/artikel/${encodeURIComponent(rawSlug)}`,
      lastModified: toValidDate(item.created_at, homeLastMod),
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  return [...staticPages, ...articlePages];
}