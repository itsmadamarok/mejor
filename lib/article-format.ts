// lib/article-format.ts
// Render-time readability helpers for article HTML from lib/blog.ts.
// The stored article text is never modified; these functions only adjust the
// HTML that is sent to the browser:
//  - HTML comments (editorial notes) are removed so they never reach the page;
//  - literal Markdown emphasis left in the HTML (**texto**, *texto*) is shown
//    as bold / italic instead of raw asterisks;
//  - every <h2> gets a stable id so it can be linked to;
//  - a short "En este artículo" table of contents is inserted before the first
//    <h2> (only when the article has at least 3 sections).

export type TocItem = { id: string; text: string };

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };

function decodeEntities(text: string) {
  return text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m);
}

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^\d+-/, '') // drop section numbers ("1. …") so ids never start with a digit
    .slice(0, 80) || 'seccion';
}

/** Converts leftover Markdown emphasis in text nodes (never inside tags). */
function formatEmphasis(html: string) {
  return html
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith('<')) return part;
      return part
        .replace(/\*\*([^*\n]+?)\*\*/g, '<span class="font-bold">$1</span>')
        .replace(/(^|[^\w*])\*([^*\s][^*\n]*?)\*(?=[^\w*]|$)/g, '$1<em>$2</em>');
    })
    .join('');
}

function tocHtml(items: TocItem[]) {
  const links = items
    .map(
      (item) =>
        `<li class="flex gap-2"><span class="text-[#FFC400] font-black" aria-hidden="true">›</span><a href="#${item.id}" class="text-[#F1E8DB]/90 hover:text-[#FFC400] font-medium leading-snug transition-colors">${escapeHtml(item.text)}</a></li>`
    )
    .join('');
  return (
    `<nav aria-label="Índice del artículo" class="my-10 p-6 bg-[#161619] rounded-2xl border border-white/10 border-l-4 border-l-[#FFC400]">` +
    `<p class="text-[#FFFFFF] font-black text-sm uppercase tracking-wider mb-4">En este artículo</p>` +
    `<ol class="space-y-2.5 text-sm md:text-base">${links}</ol>` +
    `</nav>`
  );
}

export function formatArticleHtml(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();

  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '');

  let out = formatEmphasis(withoutComments).replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (match, attrs: string, inner: string) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (!text) return match;
    let id = /\sid=["']([^"']+)["']/.exec(attrs)?.[1];
    if (!id) {
      const base = slugifyHeading(text);
      id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      attrs = ` id="${id}"${attrs}`;
    }
    used.add(id);
    toc.push({ id, text });
    return `<h2${attrs}>${inner}</h2>`;
  });

  if (toc.length >= 3) {
    const first = out.search(/<h2\b/);
    if (first >= 0) out = out.slice(0, first) + tocHtml(toc) + out.slice(first);
  }

  return { html: out, toc };
}
