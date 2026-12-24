const ALLOWED_TAGS = new Set([
  "p", "br", "div", "span", "hr",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup", "mark", "small",
  "ul", "ol", "li", "blockquote", "pre", "code",
  "a", "img",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
]);

const BLOCKED_TAGS = new Set([
  "script", "style", "iframe", "object", "embed", "form", "input", "textarea",
  "button", "select", "option", "link", "meta", "base", "svg", "math",
  "noscript", "frame", "frameset", "applet", "template",
]);

const ALLOWED_ATTRS = {
  a: ["href", "title", "target"],
  img: ["src", "alt", "title", "width", "height"],
};

const DANGEROUS_URL = /^\s*(javascript|vbscript|data):/i;

export function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function looksLikeHtml(content) {
  return /<\/?[a-z][^>]*>/i.test(String(content ?? ""));
}

function cleanNode(node) {
  const children = Array.from(node.childNodes);
  for (const child of children) {
    if (child.nodeType === 8) {
      child.remove();
      continue;
    }
    if (child.nodeType !== 1) continue;

    const tag = child.tagName.toLowerCase();

    if (BLOCKED_TAGS.has(tag)) {
      child.remove();
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      cleanNode(child);
      const parent = child.parentNode;
      if (parent) {
        while (child.firstChild) parent.insertBefore(child.firstChild, child);
        child.remove();
      }
      continue;
    }

    const allowed = ALLOWED_ATTRS[tag] || [];
    for (const attr of Array.from(child.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value || "";
      const isUrl = name === "href" || name === "src";
      const isSafeDataImage = name === "src" && /^data:image\//i.test(value);
      if (!allowed.includes(name) || (isUrl && DANGEROUS_URL.test(value) && !isSafeDataImage)) {
        child.removeAttribute(attr.name);
      }
    }

    if (tag === "a") {
      child.setAttribute("rel", "noopener noreferrer");
    }

    cleanNode(child);
  }
}

export function sanitizeHtml(html) {
  const source = String(html ?? "");
  if (typeof window === "undefined" || typeof window.DOMParser === "undefined") {
    return escapeHtml(source);
  }
  const doc = new window.DOMParser().parseFromString(source, "text/html");
  if (!doc.body) return escapeHtml(source);
  cleanNode(doc.body);
  return doc.body.innerHTML;
}

// Renders stored content as safe HTML: rich HTML is sanitized (safe formatting kept),
// plain text is escaped and its line breaks preserved.
export function toSafeHtml(content) {
  const text = String(content ?? "");
  if (looksLikeHtml(text)) return sanitizeHtml(text);
  return escapeHtml(text).replace(/\n/g, "<br>");
}