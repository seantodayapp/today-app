/** Sentinel value for a tag with no color assigned. */
export const COLORLESS = -1 as const;

/**
 * Color index into the active palette's `colors` array.
 * -1 (COLORLESS) means the tag renders without a color chip.
 */
export type TagColorIndex = number;

/** A user-created label that can be applied to tasks and notes. */
export interface Tag {
  id: number;
  name: string;
  /** Index into Palette.colors, or COLORLESS (-1). */
  colorIndex: TagColorIndex;
}

/**
 * A synthetic tag that represents a Project.
 * Project tags are stored alongside regular tags so that tasks and notes
 * can reference a project via their `tagIds` array using the same field.
 */
export interface ProjectTag {
  id: number;
  /** Mirrors the project name. */
  name: string;
  projectId: string;
}

/** Union of all tag-like objects that can appear in a tagIds array. */
export type AnyTag = Tag | ProjectTag;

export function isProjectTag(tag: AnyTag): tag is ProjectTag {
  return 'projectId' in tag;
}
