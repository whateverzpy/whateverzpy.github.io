// @ts-check
import { defineConfig } from "astro/config";

import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";

import mdx from "@astrojs/mdx";
import remarkMath from "remark-math";
import { bundledLanguagesInfo } from "shiki";
import rehypeKatex from "rehype-katex";
import { SKIP, visit } from "unist-util-visit";
import { remarkGfmHtmlLinks } from "./src/utils/remark-gfm-html-links.mjs";
import { devSearchIndex } from "./src/utils/dev-search-index.mjs";

// Resolve names once during highlighting. Readers only receive the label in use.
const languageNames = new Map(
  bundledLanguagesInfo.flatMap(({ id, aliases = [], name }) =>
    [id, ...aliases].map((lang) => /** @type {const} */ ([lang, name])),
  ),
);

/** @type {import('@astrojs/markdown-remark').RehypePlugin} */
function articleSemantics() {
  return (tree, file) => {
    const english = file.data.astro?.frontmatter?.language === "en";
    visit(tree, "element", (node) => {
      const attrs = node.properties;
      // KaTeX hides the visual spans even when there is no MathML alternative.
      if (Array.isArray(attrs.className) && attrs.className.includes("katex-html")) {
        delete attrs.ariaHidden;
        attrs.role = "math";
        return SKIP;
      }
      if (node.tagName === "h2" && attrs.id === "footnote-label") {
        delete attrs.className;
        attrs["data-i18n-text-zh"] = "脚注";
        attrs["data-i18n-text-en"] = "Footnotes";
        node.children = [{ type: "text", value: english ? "Footnotes" : "脚注" }];
      }
      if (attrs.dataFootnoteBackref != null && typeof attrs.ariaLabel === "string") {
        const zh = attrs.ariaLabel.replace("Back to reference ", "返回脚注引用 ");
        attrs["data-i18n-aria-label-zh"] = zh;
        attrs["data-i18n-aria-label-en"] = attrs.ariaLabel;
        if (!english) attrs.ariaLabel = zh;
      }
    });
  };
}

export default defineConfig({
  site: "https://whateverzpy.github.io",

  markdown: {
    processor: unified({
      gfm: true,
      smartypants: false,
      remarkPlugins: [remarkGfmHtmlLinks, remarkMath],
      rehypePlugins: [[rehypeKatex, { output: "html" }], articleSemantics],
    }),
    shikiConfig: {
      transformers: [{
        pre(node) {
          const lang = this.options.lang;
          const name = languageNames.get(lang);
          if (name) node.properties.dataLanguageName = name;
        },
      }],
      themes: {
        light: "github-light-high-contrast",
        dark: "github-dark-default",
      },
    },
  },

  vite: {
    plugins: [tailwindcss(), devSearchIndex()],
  },

  integrations: [mdx()],
});
