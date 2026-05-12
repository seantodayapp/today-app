import type { Task } from './task.js';
import type { Note } from './note.js';

/**
 * A named initiative that groups related tasks and notes.
 * Each project owns a synthetic ProjectTag; tasks and notes opt-in by
 * including that tagId in their `tagIds` array.
 */
export interface Project {
  id: string;
  name: string;
  /** Hex color string, e.g. "#2563EB". */
  color: string;
  /** ID of the ProjectTag that represents this project in tag arrays. */
  tagId: number;
  /**
   * Explicit item ordering for "custom" sort mode.
   * Each entry is a key like "t42" (task id 42) or "n7" (note id 7).
   * null means the project has never been manually reordered.
   */
  customOrder: string[] | null;
}

/** A task item as it appears in the project feed. */
export interface ProjectTaskItem {
  type: 'task';
  /** Stable sort/drag key, e.g. "t42". */
  key: string;
  sortDate: number;
  done: boolean;
  overdue: boolean;
  data: Task;
}

/** A note item as it appears in the project feed. */
export interface ProjectNoteItem {
  type: 'note';
  /** Stable sort/drag key, e.g. "n7". */
  key: string;
  sortDate: number;
  done: false;
  overdue: false;
  data: Note;
}

export type ProjectItem = ProjectTaskItem | ProjectNoteItem;

/** How items in the project feed are ordered. */
export type SortMode = 'chron' | 'custom';
