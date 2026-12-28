import type { AstroIntegration } from "astro";
export { isRtl, markHtml, markText } from "./marks.js";
/** Marks every right-to-left page of a static build. */
export default function bidiMarks(): AstroIntegration;
