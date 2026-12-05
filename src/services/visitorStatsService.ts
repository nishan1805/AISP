import { supabase } from '@/utils/supabaseClient';
import Tables from '@/constants/tables';
import type { VisitorStats } from '@/types/supabase';

export const visitorStatsService = {
  async getCount(): Promise<number | null> {
    const { data, error } = await supabase
      .from(Tables.VisitorStats)
      .select('count')
      .eq('id', 1)
      .single<Pick<VisitorStats, 'count'>>();

    if (error) throw error;
    return data?.count ?? null;
  },

  async incrementCount(): Promise<number | null> {
    const { data, error } = await supabase.rpc('increment_visitor_count');

    if (error) throw error;
    return data;
  },
};
