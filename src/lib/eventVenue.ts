import { calendarLocation, type CalendarEvent } from "./eventCalendar";

/** Publisher branding is not an event venue or organizer. */
export function eventVenue(event: CalendarEvent & { name?: string | null }): string {
  const location = calendarLocation(event);
  if (location) return location;
  const organizer = event.body.match(/^(?:организатор|ұйымдастырушы|organizer|organiser)\s*:\s*(.+)$/im)?.[1]?.trim();
  const name = organizer || event.name?.trim() || "";
  return /^(?:(?:администратор|әкімші|admin(?:istrator)?)\s+)?bala\s*hub$/i.test(name) ? "" : name;
}