/**
 * Parses the generated icon geometry (self-closing tags with double-quoted
 * attributes, e.g. `<path d="M6 9l6 6 6-6"/>`) into plain tag/attribute
 * specs that `h()` can render. Vue has no `dangerouslySetInnerHTML`, and
 * parsing keeps the adapter SSR-safe (no innerHTML required).
 */

export interface SvgSpec {
  tag: string;
  attrs: Record<string, string>;
}

const TAG_RE = /<([a-z][a-z0-9]*)\s*([^>]*?)\/?>/gi;
const ATTR_RE = /([:a-zA-Z_-]+)="([^"]*)"/g;

const cache = new Map<string, SvgSpec[]>();

/** Parse (and memoize) icon geometry into renderable specs. */
export function parseSvg(markup: string): SvgSpec[] {
  const cached = cache.get(markup);
  if (cached) return cached;

  const specs: SvgSpec[] = [];
  for (const match of markup.matchAll(TAG_RE)) {
    const attrs: Record<string, string> = {};
    for (const attr of match[2].matchAll(ATTR_RE)) {
      attrs[attr[1]] = attr[2];
    }
    specs.push({ tag: match[1], attrs });
  }

  if (specs.length === 0) {
    throw new Error(`[sector-ui-vue] no SVG elements parsed from: ${markup}`);
  }

  cache.set(markup, specs);
  return specs;
}
