/** Marks one piece of plain text. Running it twice changes nothing more. */
export function markText(text: string): string;
/** True when the page says it is written from right to left. */
export function isRtl(html: string): boolean;
/** Marks the visible text of a whole page. A page without `<html dir="rtl">` comes back as it was. */
export function markHtml(html: string): string;
