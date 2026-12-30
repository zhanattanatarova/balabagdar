import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { EMPTY_SECTION_AVAILABILITY, getSectionAvailability, type SectionPub } from "@/lib/sectionAvailability";

const SECTION_PUB_COLS = "id,category,city,event_date,event_end_date,season,deal_until,club_id";

export function useSectionAvailability(city: string) {
  const { data, isPending } = useQuery<SectionPub[]>({
    queryKey: ["section-availability", city],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("announcements_public")
        .select(SECTION_PUB_COLS)
        .eq("city", city)
        .gt("expires_at", new Date().toISOString());
      if (error) throw error;
      return (data || []) as SectionPub[];
    },
    // A newly published record brings its links back without a manual site change.
    refetchInterval: 60_000,
  });

  return {
    loading: isPending,
    availability: data ? getSectionAvailability(data) : EMPTY_SECTION_AVAILABILITY,
  };
}
