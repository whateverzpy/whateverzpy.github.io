---
title: "Markdown Feature Test"
description: "A rendering test for Markdown, GFM, and frontmatter in Astro"
pubDate: 2026-05-12
updatedDate: 2026-05-12
author: "Leo Zhu"
tags:
  - Astro
  - Markdown
  - Test
draft: false
language: en
translationKey: markdown-rendering-test
heroImage: "./hero-test.png"
---

# H1 Heading

This article tests Astro's Markdown rendering.

## H2 Heading

### H3 Heading

#### H4 Heading

##### H5 Heading

###### H6 Heading

---

## Paragraphs and line breaks

This is the first paragraph. An ordinary line break in Markdown usually does not create a new paragraph.

This is the second paragraph.

Two trailing spaces create a soft line break.  
This is the next line in the same paragraph.

---

## Emphasis

Plain text.

*Italic*

**Bold**

***Bold italic***

~~Strikethrough~~

`Inline code`

---

## Links

[Astro website](https://astro.build)

Autolink: https://astro.build

---

## Images

![Test image](./hero-test.png)

---

## Unordered lists

- First item
- Second item
  - Nested item A
  - Nested item B
- Third item

## Ordered lists

1. First step
2. Second step
   1. Substep
   2. Substep
3. Third step

## Task lists

- [x] Completed
- [ ] Not completed
- [ ] Continue testing

---

## Blockquotes

> This is a first-level blockquote.
>
> > This is a nested blockquote.
>
> A blockquote can also contain **bold text** and `code`.

---

## Tables

| Feature | Markdown | Astro |
|:---|:---:|---:|
| Headings | Supported | Supported |
| Tables | Supported by GFM | Supported |
| Task lists | Supported by GFM | Supported |
| Components | Not supported | Use MDX |

---

## Code blocks

```js
const site = "Astro";

function greet(name) {
  return `Hello, ${name}!`;
}

console.log(greet(site));
```

```ts
type Post = {
  title: string;
  pubDate: Date;
  draft?: boolean;
};

const post: Post = {
  title: "Markdown Feature Test",
  pubDate: new Date("2026-05-12"),
};
```

```bash
pnpm create astro@latest
pnpm astro add mdx
pnpm dev
```

```ansi
[1;31mERROR[0m
[1;32mSUCCESS[0m
[1;33mWARNING[0m
```

---

## HTML

<div class="custom-html-block">
  <p>HTML can be written directly in Markdown.</p>
</div>

<details>
  <summary>Click to expand</summary>

This content is inside the details element.

</details>

---

## Footnotes

This sentence has a footnote.[^note]

[^note]: This is the footnote content.

---

## Escaped characters

\*This will not become italic\*

\# This will not become a heading

---

## Special characters

English punctuation: , . ! ? ; :

Symbols: & < > " '

Emoji: 🚀 🧪 📚

---

## Mathematical formula test

If remark-math and rehype-katex are installed and configured, you can test:

Inline formula: $E = mc^2$

Display formula:

$$
f(x) = x^2 + 2x + 1
$$

Without a configured math plugin, this content will usually be handled as plain text.

---

## Conclusion

If everything above renders correctly, the basic Markdown test has passed.
