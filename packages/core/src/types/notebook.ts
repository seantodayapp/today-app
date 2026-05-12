/**
 * A named collection that groups related notes.
 * The `name` field doubles as the unique identifier — notes reference
 * their notebook by name, so renaming requires updating all child notes.
 */
export interface Notebook {
  name: string;
  /** Hex color string, e.g. "#378ADD". Used for notebook chips and dots. */
  color: string;
  /** Whether the user is allowed to delete this notebook. */
  deletable: boolean;
}
