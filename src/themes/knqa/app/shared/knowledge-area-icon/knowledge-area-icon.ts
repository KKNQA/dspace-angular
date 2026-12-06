/**
 * Keyword → Font Awesome icon mapping for the KNQA "Knowledge Areas" (top-level communities).
 * Matched case-insensitively against the community name; first match wins, falling back to a
 * generic folder icon. Used by the home page tiles and the Knowledge Areas page.
 */
const KNOWLEDGE_AREA_ICONS: [RegExp, string][] = [
  [/research|publication/i, 'fa-book-open'],
  [/legal|regulatory/i, 'fa-scale-balanced'],
  [/corporate|governance|institutional/i, 'fa-landmark'],
  [/qualification/i, 'fa-graduation-cap'],
  [/standard|guideline/i, 'fa-list-check'],
  [/department/i, 'fa-folder-tree'],
  [/multimedia|media/i, 'fa-photo-film'],
  [/histor|archive/i, 'fa-box-archive'],
];

const DEFAULT_ICON = 'fa-folder-open';

export function knqaKnowledgeAreaIcon(name: string): string {
  const match = KNOWLEDGE_AREA_ICONS.find(([pattern]) => pattern.test(name ?? ''));
  return match ? match[1] : DEFAULT_ICON;
}
