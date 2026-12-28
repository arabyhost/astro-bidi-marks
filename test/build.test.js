import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "astro";
import bidiMarks from "../index.js";

const M = "\u200E";

test("a real Astro build", async () => {
  await build({ root: fileURLToPath(new URL("site/", import.meta.url)), logLevel: "error", integrations: [bidiMarks()] });
  const read = (path) => readFile(new URL(`site/dist/${path}`, import.meta.url), "utf8");
  const page = await read("index.html");
  assert.ok(page.includes(`<title>دليل ${M}.com</title>`));
  assert.ok(page.includes(`سجّل اسمك على ${M}.com واكتب <code>.env</code> بلغة C++${M} واتصل على ${M}+20 100 123 4567`));
  assert.ok(!(await read("en/index.html")).includes(M));
});
