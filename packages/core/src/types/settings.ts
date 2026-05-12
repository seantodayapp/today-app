/** 0 = Sunday, 1 = Monday, … 6 = Saturday */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type CalendarView = 'week' | 'month';

export type NavTab = 'notes' | 'today' | 'calendar';

export type IntegrationStatus = 'connected' | 'disconnected';

export type IntegrationCategory =
  | 'calendar'
  | 'productivity'
  | 'communication'
  | 'storage';

export interface Integration {
  id: string;
  name: string;
  description: string;
  status: IntegrationStatus;
  category: IntegrationCategory;
}

export interface AppSettings {
  /** Index into the PALETTES array. */
  activePaletteIndex: number;
  /** Which day the week begins on in the calendar. */
  startOfWeek: DayOfWeek;
  /** When true, the week view also respects startOfWeek (not just month view). */
  applyStartOfWeekToWeekView: boolean;
}
