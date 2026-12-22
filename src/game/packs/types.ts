/** One picture in a puzzle pack. It is ten rows of ten cells. */
export interface PackPicture {
  /** A short name, unique inside the pack, such as 'tree' or 'rocket'. */
  id: string;
  /** The name shown in the app, such as 'Tree'. */
  name: string;
  /**
   * Ten rows of ten cells. '#' is a filled square and '.' is a clear square.
   * The picture is the solution, so it should read at a glance.
   */
  rows: readonly string[];
}

export interface PuzzlePack {
  /** A short name for the pack, such as 'nature'. */
  id: string;
  /** The name shown in the app, such as 'Nature'. */
  name: string;
  /** One short line that says what the pack holds. */
  blurb: string;
  /** Eleven to thirteen pictures (ten until 2026-12-22); new ones go at the end so saved progress keeps. */
  pictures: readonly PackPicture[];
}
