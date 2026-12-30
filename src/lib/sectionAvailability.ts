import { dealActive, holidayItems, SEASONS } from "./collections";

export interface SectionPub {
  id: string;
  category: string;
  city: string;
  event_date: string | null;
  event_end_date: string | null;
  season: string | null;
  deal_until: string | null;
  club_id: string | null;
}

export interface SectionAvailability {
  board: boolean;
  deals: boolean;
  holidays: boolean;
}

export const EMPTY_SECTION_AVAILABILITY: SectionAvailability = { board: false, deals: false, holidays: false };

/** Availability is derived from the same active public records that the sections display. */
export function getSectionAvailability(pubs: SectionPub[], now: Date = new Date()): SectionAvailability {
  const board = pubs.some((p) => p.category !== "event" && p.category !== "promo" && p.category !== "trial");
  const deals = pubs.some((p) => (p.category === "promo" || p.category === "trial") && dealActive(p, now));
  const holidays = SEASONS.some((season) => holidayItems([], pubs, season, now).pubs.length > 0);
  return { board, deals, holidays };
}
