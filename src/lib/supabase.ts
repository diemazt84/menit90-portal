import { createClient } from '@supabase/supabase-js';
import type { MatchData } from '@/components/MatchCenter';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Article {
  id: string;
  slug: string;
  title: string;
  headline: string | null;
  category: string;
  excerpt: string | null;
  content: string;
  youtube_video_id: string | null;
  thumbnail_url: string | null;
  tags: string[] | null;
  status: string;
  views: number;
  created_at: string;
  match_data?: MatchData | null;
}