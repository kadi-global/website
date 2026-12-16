/**
 * Prefix for files in /public. Empty on a normal deployment; set to the repository
 * path for the static GitHub Pages preview, where the site lives under /<repo>.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}
