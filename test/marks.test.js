import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import bidiMarks, { isRtl, markHtml, markText } from "../index.js";

const M = "\u200E";
const show = (text) => markText(text).replaceAll(M, "|");

test("a sign before a Latin word", () => {
  assert.equal(show("سجّل اسمك على .com اليوم"), "سجّل اسمك على |.com اليوم");
  assert.equal(show("ملف .env"), "ملف |.env");
  assert.equal(show("(.htaccess)"), "(|.htaccess)");
  assert.equal(show("تابعنا على @arabyhost"), "تابعنا على |@arabyhost");
  assert.equal(show("افتح /etc/hosts"), "افتح |/etc/hosts");
  assert.equal(show("في ../src/pages"), "في |../src/pages");
  assert.equal(show("مجلد ~/site"), "مجلد |~/site");
  assert.equal(show("شغّل --force"), "شغّل |--force");
  assert.equal(show("$HOME هنا"), "|$HOME هنا");
  assert.equal(show("הדומיין .com שלך"), "הדומיין |.com שלך");
});

test("a sign after a Latin word", () => {
  assert.equal(show("لغة C++ أو C#، أيضًا"), "لغة C++| أو C#|، أيضًا");
  assert.equal(show("الدرجة A+."), "الدرجة A+|.");
});

test("numbers", () => {
  assert.equal(show("اتصل على +20 100 123 4567 الآن"), "اتصل على |+20 100 123 4567 الآن");
  assert.equal(show("اتصل على 010 1234 5678 الآن"), "اتصل على |010 1234 5678 الآن");
  assert.equal(show("الحرارة -5 اليوم"), "الحرارة |-5 اليوم");
});

test("what already reads well stays as it was", () => {
  for (const text of ["السعر 100.5 جنيه", "من 10-20 موقعًا", "ساعات 09:00-17:00", "نسبة 50% فقط", "هل تعمل بـNode.js؟", "إصدار 2.0 وتاريخ 2026-12-28", "00201001234567", "نص عربي فقط.", "", "3.14", "a.b"])
    assert.equal(markText(text), text);
});

test("twice is once", () => {
  for (const text of ["على .com و.net", "C++ وC#", "+20 100 123 4567"]) assert.equal(markText(markText(text)), markText(text));
});

test("only the text of a right-to-left page", () => {
  const page = (dir) => `<!DOCTYPE html><html lang="ar" ${dir}><head><title>على .com</title><meta content="على .com"></head><body><!-- على .com --><p title=".com">على .com</p><code>.env</code><pre>على .env</pre><script>const a=" .com"</script></body></html>`;
  assert.equal(markHtml(page('dir="rtl"')).replaceAll(M, "|"), page('dir="rtl"').replace("<title>على .com", "<title>على |.com").replace('">على .com</p>', '">على |.com</p>'));
  assert.equal(markHtml(page('dir="ltr"')), page('dir="ltr"'));
  assert.ok(isRtl("<html dir=rtl>"));
  assert.ok(isRtl("<HTML class='a' DIR='RTL'>"));
  assert.ok(!isRtl('<html lang="ar"><body dir="rtl">'));
});

test("the integration rewrites the built pages", async () => {
  const root = await mkdtemp(join(tmpdir(), "bidi-"));
  await mkdir(join(root, "en/about"), { recursive: true });
  await writeFile(join(root, "index.html"), '<html lang="ar" dir="rtl"><p>على .com</p></html>');
  await writeFile(join(root, "en/about/index.html"), '<html lang="en" dir="ltr"><p>on .com</p></html>');
  const said = [];
  await bidiMarks().hooks["astro:build:done"]({ dir: pathToFileURL(root + "/"), logger: { info: (line) => said.push(line) } });
  assert.equal(await readFile(join(root, "index.html"), "utf8"), `<html lang="ar" dir="rtl"><p>على ${M}.com</p></html>`);
  assert.equal(await readFile(join(root, "en/about/index.html"), "utf8"), '<html lang="en" dir="ltr"><p>on .com</p></html>');
  assert.deepEqual(said, ["1 of 2 pages had signs to hold in place"]);
});
