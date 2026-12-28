/**
 * In a right-to-left page a sign that belongs to no language takes the paragraph's direction, so ".com" is drawn as
 * "com.", "C++" as "++C" and "+20 100 123 4567" as "4567 123 100 20+". One invisible left-to-right mark (U+200E) beside the
 * sign keeps it where it was written. The text itself does not change.
 */
const LRM = "\u200E";

/** What can stand before a Latin word that begins with a sign: nothing, a space, an opening bracket or quote, or a right-to-left letter. */
const BEFORE = "(^|[\\s(\\[«“\"'،؛:/\\u0590-\\u08FF\\uFB1D-\\uFDFF\\uFE70-\\uFEFC])";
/** What can stand after a word that ends with a sign. */
const AFTER = "(?=$|[\\s)\\]»”\"'،؛:.!؟?\\u0590-\\u08FF\\uFB1D-\\uFDFF\\uFE70-\\uFEFC])";

const RULES = [
  // .com  .env  @name  #tag  /etc/hosts  --force  $HOME  ~/site
  [new RegExp(`${BEFORE}(?=(?:\\.{1,2}/?|[@#$/]|~/|-{1,2})[A-Za-z_])`, "gu"), `$1${LRM}`],
  // +20 100 123 4567  -5  and  010 1234 5678: a number with its sign, and groups of seven digits or more that belong together
  [new RegExp(`${BEFORE}(?=[+\\-]\\d|0(?=\\d*[ -])(?:[ -]?\\d){6,14}(?![\\d:]))`, "gu"), `$1${LRM}`],
  // C++  C#  A+
  [new RegExp(`([A-Za-z][A-Za-z0-9]*[+#]{1,2})${AFTER}`, "gu"), `$1${LRM}`],
];

/** Marks one piece of plain text. Running it twice changes nothing more. */
export function markText(text) {
  if (!/[A-Za-z0-9]/.test(text)) return text;
  return RULES.reduce((out, [pattern, into]) => out.replace(pattern, into), text);
}

// Code, scripts and drawings stay as written; so does every tag. Comments too.
const PARTS = /<!--[\s\S]*?-->|<(script|style|pre|code|kbd|samp|textarea|svg|math)\b[\s\S]*?<\/\1\s*>|<[^>]*>|[^<]+/gi;
const RTL_PAGE = /<html\b[^>]*\bdir\s*=\s*(["']?)rtl\1(?=[\s>])/i;

/** True when the page says it is written from right to left. */
export const isRtl = (html) => RTL_PAGE.test(html);

/** Marks the visible text of a whole page. A page without `<html dir="rtl">` comes back as it was. */
export function markHtml(html) {
  return isRtl(html) ? html.replace(PARTS, (part) => (part[0] === "<" ? part : markText(part))) : html;
}
