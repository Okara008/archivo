import { createId } from "@/lib/data/localDatabase";
import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import type { EventRecord } from "@/lib/data/types";

export type CalendarEvent = EventRecord;
export type CalendarEventDraft = Pick<CalendarEvent, "title" | "description" | "start_date" | "start_time" | "repeat_unit" | "interval_count" | "days_of_week">;

export function useCalendarStore() {
  const { database, isLoading, commit } = useLocalDatabase();
  const events = database.events;
  return {
    events, isLoading,
    addEvent(draft: CalendarEventDraft) {
      const id = createId();
      const event: CalendarEvent = { id, user_id: database.user.id, ...draft, stopped_on: null };
      commit((current) => ({ ...current, events: [...current.events, event] }));
      return id;
    },
    updateEvent(id: string, draft: CalendarEventDraft) { commit((current) => ({ ...current, events: current.events.map((event) => event.id === id ? { ...event, ...draft } : event) })); },
    stopRepeating(id: string) { commit((current) => ({ ...current, events: current.events.map((event) => event.id === id ? { ...event, repeat_unit: null, interval_count: 1, days_of_week: null, stopped_on: event.start_date } : event) })); },
    deleteEvent(id: string) { commit((current) => ({ ...current, events: current.events.filter((event) => event.id !== id), notifications: current.notifications.filter((item) => item.event_id !== id) })); },
  };
}
