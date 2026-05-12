/** A freeform text note the user has written. */
export interface Note {
  id: number;
  /**
   * Name of the Notebook this note belongs to.
   * Empty string means the note has no notebook ("uncategorised").
   */
  notebookName: string;
  title: string;
  body: string;
  /**
   * IDs of tags (regular Tag.id or ProjectTag.id) attached to this note.
   * Project membership is expressed by including the project's ProjectTag id.
   */
  tagIds: number[];
  /** IDs of Task records linked to this note. */
  linkedTaskIds: number[];
  pinned: boolean;
  /** Unix timestamp (ms) when the note was first created. */
  createdAt: number;
  /** Unix timestamp (ms) of the last edit. */
  editedAt: number;
}

/**
 * A Note that has been moved to the archive.
 * Retains all Note fields plus the date it was archived.
 */
export interface ArchivedNote extends Note {
  /** Locale-formatted date string, e.g. "5/11/2026". */
  archivedAt: string;
}
