import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import currentUser from "@/lib/mock/currentUser.json";

export type CalendarEvent = {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  start_date: string;
  start_time: string;
  repeat_unit: "day" | "week" | "month" | null;
  interval_count: number;
  days_of_week: string[] | null;
  stopped_on: string | null;
};
export type CalendarEventDraft = Pick<CalendarEvent, "title" | "description" | "start_date" | "start_time" | "repeat_unit" | "interval_count" | "days_of_week">;
type CalendarStoreValue = {
  events: CalendarEvent[];
  addEvent: (draft: CalendarEventDraft) => number;
  updateEvent: (id: number, draft: CalendarEventDraft) => void;
  stopRepeating: (id: number) => void;
  deleteEvent: (id: number) => void;
};
const CalendarStoreContext = createContext<CalendarStoreValue | null>(null);
const initialEvents = currentUser.events as CalendarEvent[];

export function CalendarStoreProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CalendarEvent[]>(() => initialEvents);
  const nextId = useRef(Math.max(0, ...initialEvents.map((event) => event.id)) + 1);
  const value = useMemo<CalendarStoreValue>(() => ({
    events,
    addEvent(draft) {
      const id = nextId.current++;
      setEvents((items) => [...items, { id, user_id: currentUser.user.id, ...draft, stopped_on: null }]);
      return id;
    },
    updateEvent(id, draft) { setEvents((items) => items.map((event) => event.id === id ? { ...event, ...draft } : event)); },
    stopRepeating(id) { setEvents((items) => items.map((event) => event.id === id ? { ...event, repeat_unit: null, interval_count: 1, days_of_week: null, stopped_on: event.start_date } : event)); },
    deleteEvent(id) { setEvents((items) => items.filter((event) => event.id !== id)); },
  }), [events]);
  return <CalendarStoreContext.Provider value={value}>{children}</CalendarStoreContext.Provider>;
}

export function useCalendarStore() {
  const value = useContext(CalendarStoreContext);
  if (!value) throw new Error("useCalendarStore must be used inside CalendarStoreProvider");
  return value;
}
