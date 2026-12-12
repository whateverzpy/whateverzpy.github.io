---
title: "Markdown Feature Test"
description: "CommonMark blocks and inlines, with examples of all five GitHub Flavored Markdown extensions."
pubDate: 2026-05-12
updatedDate: 2026-11-22
author: "Leo Zhu"
tags:
  - Astro
  - Markdown
  - Test
draft: false
language: en
translationKey: markdown-rendering-test
---

This article shows how the site renders CommonMark and GitHub Flavored Markdown (GFM). The [MDX examples](/docs/test-en/) cover components. To check the published specification examples and the generated pages, run `pnpm run build` followed by `pnpm run test:content` from the project root.

## Headings and thematic breaks

These are the six ATX heading levels. The first heading also uses optional closing hashes.

# Level one #
## Level two
### Level three
#### Level four
##### Level five
###### Level six

Setext level one
================

Setext level two
----------------

***

## Paragraphs, line breaks and entities

A soft line break
continues the same paragraph. End a line with a backslash or at least two spaces to insert a hard break.\
A new line starts here.

Backslash escapes preserve literal \*asterisks\* and \[brackets\]. Entities can be named (&copy;), decimal (&#38;) or hexadecimal (&#x4E2D;). Straight quotes around "Astro" and three hyphens --- retain their original characters.

## Emphasis, code and precedence

*Italic*, _also italic_, **bold**, __also bold__, and ***nested emphasis***. Double backticks can enclose a single backtick, as in `` a`b ``. The asterisks in `**literal text**` stay visible.

Four spaces or a tab can introduce an indented code block.

    alpha = 1
    beta  = 2

~~~js
const literal = "**keep the asterisks**";
~~~

````text
```js
console.log("inner fence");
```
````

## Block quotes and lists

> A single quotation\
> spans two lines.
>
> > A nested quotation can include **emphasis**.
>
> - A list inside the quotation

3. An ordered list starting at three
4. The next item
   - A nested bullet
   - Another tight item

- An item with more than one paragraph.

  This is the second paragraph of the same item.

- The next item.

## Links, images and raw HTML

An [inline link](https://commonmark.org "CommonMark"), a [full reference][spec], a [spec][] reference and a shortcut [spec] each demonstrate a link form. Angle-bracket autolinks support both <https://example.org/guide> and <reader@example.org>.

[spec]: https://spec.commonmark.org/ "CommonMark specification"

![Local image example][swatch]

[swatch]: ./hero-test.png "Reference-style image"

Inline HTML can mark a key such as <kbd>Enter</kbd>. Use the keyboard to open the following HTML block.

<details>
<summary>Open the HTML example</summary>

This is a **Markdown paragraph** inside the open block.

</details>

## GFM tables

| Syntax | Centered | Right-aligned |
| :--- | :---: | ----: |
| Escaped pipe A\|B | **Emphasis** | 128 |
| Empty cell | | 4 |

## GFM tasks, strikethrough and extended autolinks

- [x] Completed task
- [ ] Open task
  - [X] Completed subtask

~~A withdrawn conclusion~~.

These five addresses are written as bare links in the source.

- Bare domain www.example.org
- Full URL https://example.org/notes
- Email reader@example.org
- Mail scheme mailto:reader@example.org
- XMPP address with a resource xmpp:reader@example.org/desktop

Observe the punctuation around this URL (https://example.org/notes).

## GFM raw HTML filtering

The source below appears as text in the rendered page.

<textarea>Filtered sample</textarea>

## Site extensions

A footnote links back to its reference.[^note] The inline equation $E = mc^2$ and the display equation below render at build time.

[^note]: This is the sample footnote.

$$
f(x) = x^2 + 2x + 1
$$

[CommonMark specification](https://spec.commonmark.org/) · [GFM specification](https://github.github.com/gfm/)
