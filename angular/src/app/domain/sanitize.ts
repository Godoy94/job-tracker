const ALLOWED = new Set(['P', 'BR', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'B', 'I', 'H2', 'H3', 'H4', 'A']);
const DROPPED = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META']);

function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, '&quot;');
}

function render(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return escapeText(node.textContent ?? '');
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const element = node as HTMLElement;
  const tag = element.tagName;
  if (DROPPED.has(tag)) return '';

  const children = Array.from(element.childNodes).map(render).join('');
  if (!ALLOWED.has(tag)) return children;
  if (tag === 'BR') return '<br>';

  if (tag === 'A') {
    const href = element.getAttribute('href') ?? '';
    if (!/^https?:\/\//i.test(href)) return children;
    return `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">${children}</a>`;
  }

  return `<${tag.toLowerCase()}>${children}</${tag.toLowerCase()}>`;
}

export function sanitizeHtml(input: string): string {
  if (!input.trim()) return '';
  const document = new DOMParser().parseFromString(input, 'text/html');
  return Array.from(document.body.childNodes).map(render).join('');
}

export function toSummary(html: string, max = 220): string {
  const text = sanitizeHtml(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= max) return text;
  const sliced = text.slice(0, max);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.trim()}…`;
}
