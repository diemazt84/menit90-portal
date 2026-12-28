import { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';

export const revalidate = 3600;

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://menit90plus4.my.id')
  .trim()
  .replace(/\/+$/, '');
const LEGAL_LAST_MOD = new Date('2026-12-20');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data: articles, error } = await supabase
    .from('articles')
    .select('slug, created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) {
    console.error('Gagal memuat artikel untuk sitemap:', error.message);
  }

  const articleRows = articles || [];
  const homeLastMod = articleRows[0]?.created_at
    ? new Date(articleRows[0].created_at)
    : LEGAL_LAST_MOD;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: homeLastMod,
      changeFrequency: 'daily',
      priority: 1.0,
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

  const articlePages: MetadataRoute.Sitemap = articleRows.map((item) => ({
    url: `${BASE_URL}/artikel/${item.slug}`,
    lastModified: new Date(item.created_at),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticPages, ...articlePages];
}