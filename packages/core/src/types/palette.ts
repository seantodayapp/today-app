/**
 * One semantic color slot used to style tags.
 * Each palette defines 7 of these, cycling through them as tags are created.
 */
export interface PaletteColor {
  /** Light tinted background used for tag chips. */
  background: string;
  /** Dark readable text color for tag chips. */
  text: string;
  /** Vivid accent — used for dots, borders, and calendar event pills. */
  accent: string;
}

/**
 * A complete color theme for the app.
 * Switching palettes reassigns all notebook and project colors automatically.
 */
export interface Palette {
  name: string;
  /** 7 semantic color slots; tag colorIndex wraps around if > 6. */
  colors: PaletteColor[];
  /** Ordered list of hex colors used when creating or recoloring notebooks. */
  notebookColors: string[];
  /** Ordered list of hex colors used when creating or recoloring projects. */
  projectColors: string[];
}
