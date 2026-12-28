# astro-bidi-marks

An [Astro](https://astro.build/) integration for sites in Arabic, Hebrew, Persian or Urdu. It keeps `.com`, `C++`, `@names` and phone numbers in the order they were written.

![Four Arabic sentences drawn by Chrome, before and after: "com." becomes ".com", "++C" becomes "C++", a phone number with its groups reversed becomes readable, and "arabyhost@" becomes "@arabyhost"](https://raw.githubusercontent.com/arabyhost/astro-bidi-marks/main/picture.png)

## Why it happens

A dot, a plus sign or an `@` belongs to no language, so at the edge of a Latin word it takes the direction of the paragraph around it. In a right-to-left paragraph it jumps to the other side of the word, and the groups of a phone number change places. The text in your file is right; only the drawing is wrong.

The cure is one invisible character, the [left-to-right mark](https://www.w3.org/International/questions/qa-bidi-unicode-controls) (U+200E), beside the sign. This integration adds it to the built pages, so nobody has to remember it while writing.

## Install

```bash
npm install github:arabyhost/astro-bidi-marks
```

```js
// astro.config.mjs
import { defineConfig } from "astro/config";
import bidiMarks from "astro-bidi-marks";

export default defineConfig({
  integrations: [bidiMarks()],
});
```

Put it last, after integrations that change the pages themselves. It needs Astro 5 or newer, and has no dependencies.

## What it changes

| Written | Drawn without it | Drawn with it |
| --- | --- | --- |
| `.com` `.env` `.htaccess` | `com.` `env.` `htaccess.` | as written |
| `C++` `C#` `A+` | `++C` `#C` `+A` | as written |
| `@name` `#tag` `$HOME` | `name@` `tag#` `HOME$` | as written |
| `/etc/hosts` `~/site` `../src` `--force` | `etc/hosts/` `site/~` `src/..` `force--` | as written |
| `+20 100 123 4567` `010 1234 5678` | `4567 123 100 20+` `5678 1234 010` | as written |
| `-5` | `5-` | as written |

## What it leaves alone

- Pages without `dir="rtl"` on `<html>`.
- `<code>`, `<pre>`, `<kbd>`, `<samp>`, scripts, styles, form text and SVG. What a reader copies from a code block has no hidden character in it. Give those blocks `dir="ltr"` in your styles or markup.
- Attributes, so links and `alt` texts stay byte for byte as they were.
- Prices, percentages, dates and ranges such as `10-20`, which already read correctly.
- Pages rendered on request. The work is done once, when the static build is ready.

## Without Astro

The two functions work anywhere:

```js
import { markHtml, markText } from "astro-bidi-marks/marks";

markText("سجّل اسمك على .com"); // one piece of text
markHtml(html); // a whole page, if it is right-to-left
```

Both can run twice on the same text: the second run changes nothing.

## Where it comes from

We build the website of [ArabyHost](https://arabyhost.com/en/), a hosting company in Cairo, with Astro: more than 3,200 pages, Arabic first. The first version of this code fixed 4,891 dots on 572 of them. The other things we learned are in [Building an Arabic website with Astro](https://arabyhost.com/en/guides/astro-arabic-rtl/).

MIT licence.
