import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { markHtml } from "./marks.js";

export { isRtl, markHtml, markText } from "./marks.js";

/** Marks every right-to-left page of a static build. */
export default function bidiMarks() {
  return {
    name: "astro-bidi-marks",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith(".html"));
        let changed = 0;
        for (const file of files) {
          const path = join(root, file);
          const html = await readFile(path, "utf8");
          const marked = markHtml(html);
          if (marked === html) continue;
          await writeFile(path, marked);
          changed += 1;
        }
        logger.info(`${changed} of ${files.length} pages had signs to hold in place`);
      },
    },
  };
}
