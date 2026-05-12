/** A single actionable item the user wants to complete. */
export interface Task {
  id: number;
  title: string;
  done: boolean;
  /**
   * IDs of tags (regular Tag.id or ProjectTag.id) attached to this task.
   * Project membership is expressed by including the project's ProjectTag id.
   */
  tagIds: number[];
  /** ISO date string 'YYYY-MM-DD'. Empty string means no date is set. */
  date: string;
  /** 24-hour time string 'HH:MM'. Empty string means no time is set. */
  time: string;
  /** IDs of Note records linked to this task. */
  linkedNoteIds: number[];
  /** Unix timestamp (ms) of the last edit. */
  editedAt: number;
}
