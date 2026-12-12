import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test from 'node:test';
import commonmark from 'commonmark-spec';
import { compile } from '@mdx-js/mdx';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { parseFragment } from 'parse5';
import { toHtml } from 'hast-util-to-html';
import config from '../astro.config.mjs';

const gfm = JSON.parse(await readFile(new URL('./fixtures/gfm.json', import.meta.url)));
const common = commonmark.tests.map(({ number, section, markdown, html }) => ({
  example: number, section, markdown: markdown.replaceAll('→', '\t'), html: html.replaceAll('→', '\t'),
}));
assert.equal(common.length, 652, 'CommonMark 0.31.2 example count');
assert.equal(new Set(gfm.examples.map(e => e.example)).size, 677, 'Published GFM example count');
const siteOptions = config.markdown.processor.options;
// Astro's final HTML5 pass closes raw tags and processes textarea's first
// newline. Capture the grammar output before that layout/serialization pass.
// The separate route tests below inspect the real final production HTML.
function captureSyntax() {
  return (tree, file) => {
    file.data.astro.frontmatter.syntaxHtml = toHtml(tree, { allowDangerousHtml: true });
  };
}
const options = { ...siteOptions, syntaxHighlight: false, rehypePlugins: [...siteOptions.rehypePlugins, captureSyntax] };
const plain = await createMarkdownProcessor({ ...options, gfm: false, remarkPlugins: [] });
const site = await createMarkdownProcessor(options);

function semanticHTML(html) {
  function node(element, literal = false) {
    if (element.nodeName === '#text') return literal ? element.value : element.value.replace(/[\t\r\n ]+/g, ' ');
    if (element.nodeName === '#comment') return ['comment', element.data];
    const tag = element.tagName ?? 'root';
    const attrs = {};
    for (const { name, value } of element.attrs ?? []) {
      if (name === 'id' && /^h[1-6]$/.test(tag)) continue;
      if (name === 'class' && ['contains-task-list', 'task-list-item'].includes(value)) continue;
      if (name === 'class') { attrs[name] = value.trim().split(/\s+/).join(' '); continue; }
      attrs[name] = ['checked', 'disabled'].includes(name) ? true : value;
    }
    const children = (element.childNodes ?? []).map(n => node(n, literal || tag === 'pre' || tag === 'code'));
    // HTML indentation between block children does not contribute to their text.
    if (['root', 'blockquote', 'ul', 'ol', 'table', 'thead', 'tbody', 'tr'].includes(tag)) {
      return [tag, attrs, children.filter(child => child !== ' ')];
    }
    return [tag, attrs, children];
  }
  return node(parseFragment(html.replace(/\n$/, '')));
}

async function compare(cases, processor) {
  const failures = [];
  for (const entry of cases) {
    try {
      const { metadata } = await processor.render(entry.markdown);
      assert.deepEqual(semanticHTML(metadata.frontmatter.syntaxHtml), semanticHTML(entry.html));
    } catch (error) {
      failures.push(`#${entry.example} ${entry.section}: ${error.message.slice(0, 430)}`);
    }
  }
  assert.equal(failures.length, 0, failures.join('\n'));
}

test(`CommonMark 0.31.2 · all ${common.length} published examples`, () => compare(common, plain));
const extensions = gfm.examples.filter(example => example.section.endsWith('(extension)'));
// GFM publishes inherited CommonMark examples with extensions switched off
// (e.g. #620 explicitly expects a bare HTTP URL to stay plain text).
// Its 0.29 comment grammar predates CommonMark 0.31.2 §6.6. Exercise the two
// conflicting inputs against the current grammar; keep the historical oracles.
const modernComments = new Map([
  [649, '<p>foo <!-- not a comment -- two hyphens --></p>'],
  [650, '<p>foo <!--> foo --&gt;</p>\n<p>foo <!-- foo---></p>'],
]);
const inherited = gfm.examples.filter(example => !extensions.includes(example) && !modernComments.has(example.example));
test(`GFM · all ${extensions.length} extension examples with the production plugins`, () => compare(extensions, site));
test(`GFM · ${inherited.length} shared base examples`, () => compare(inherited, plain));
test('GFM #649 and #650 follow the newer CommonMark HTML comment grammar', () => compare(
  gfm.examples.filter(e => modernComments.has(e.example)).map(e => ({ ...e, html: modernComments.get(e.example) })), plain,
));

// The base specifications print bare addresses as text. In the combined site
// grammar the GFM extension also links bare addresses inside literal brackets.
const extendedLinks = new Map([
  ['<foo\\+@bar.example.com>', '<p>&lt;<a href="mailto:foo+@bar.example.com">foo+@bar.example.com</a>&gt;</p>'],
  ['foo@bar.example.com', '<p><a href="mailto:foo@bar.example.com">foo@bar.example.com</a></p>'],
]);
for (const protocol of ['http', 'https']) {
  const address = protocol + '://foo.bar';
  const bare = protocol + '://example.com';
  extendedLinks.set(`<${address}/baz bim>`, `<p>&lt;<a href="${address}/baz">${address}/baz</a> bim&gt;</p>`);
  extendedLinks.set(`< ${address} >`, `<p>&lt; <a href="${address}">${address}</a> &gt;</p>`);
  extendedLinks.set(bare, `<p><a href="${bare}">${bare}</a></p>`);
}
test('combined site grammar across every CommonMark and GFM input', async () => {
  const published = gfm.examples.map(e => ({ ...e, html: modernComments.get(e.example) ?? e.html }));
  const cases = [...common, ...published].map(entry => {
    let html = extendedLinks.get(entry.markdown.trim()) ?? entry.html;
    if (entry.section === 'HTML blocks') html = html.replace(/<(\/?(?:script|style|textarea))\b/gi, '&lt;$1');
    return { ...entry, html };
  });
  await compare(cases, site);
});

test('MDX 3 rejects invalid syntax outside code examples', async () => {
  for (const source of ['<section>', '<https://example.org>', '<!-- comment -->', '{two statements; another}', 'import { from "broken"']) {
    await assert.rejects(compile(source), undefined, source);
  }
});

function checkMarkdown(html, language) {
  const english = language === 'en';
  assert.match(html, /<pre\b[^>]*data-language-name="JavaScript"/);
  if (!english) assert.match(html, /<pre\b[^>]*data-language-name="JavaScript"[^>]*><code>.*?保留星号.*?<\/code>/);
  assert.match(html, english ? /<img\b[^>]*alt="Local image example"/ : /<img\b[^>]*alt="本地图像示例"/);
  assert.match(html, english
    ? /<blockquote>\s*<p>A single quotation<br\s*\/?>\s*spans two lines\.<\/p>/
    : /<blockquote>\s*<p>一段引用<br\s*\/?>\s*跨越两行。<\/p>/);
  assert.match(html, english
    ? /A soft line break\s+continues the same paragraph\./
    : /普通软换行之后\s+仍然是同一个段落。/);
  for (const [label, href] of [
    ['www.example.org', 'http://www.example.org'],
    ['https://example.org/notes', 'https://example.org/notes'],
    ['reader@example.org', 'mailto:reader@example.org'],
    ['mailto:reader@example.org', 'mailto:reader@example.org'],
    ['xmpp:reader@example.org/desktop', 'xmpp:reader@example.org/desktop'],
  ]) {
    assert.ok(html.includes(`<a href="${href}">${label}</a></li>`), `${language} bare link ${label}`);
  }
  assert.match(html, /\(<a href="https:\/\/example\.org\/notes">https:\/\/example\.org\/notes<\/a>\)\./);
  const filtered = english ? 'Filtered sample' : '过滤样本';
  assert.match(html, new RegExp(`(?:&lt;|&#x3C;)textarea>${filtered}(?:&lt;|&#x3C;)/textarea>`, 'i'));
  assert.ok(!html.includes(`<textarea>${filtered}`));
  for (const regex of [/<h6\b/, /<hr\b/, /<ol start="3"/, /<del>/, /<th align="center">/, /<td align="right">/, /type="checkbox"/, /data-footnote-ref/, /class="katex"/, /class="astro-code/]) {
    assert.match(html, regex);
  }
}

function checkMdx(html, language) {
  const english = language === 'en';
  const localized = english
    ? ['Color swatch for the local MDX image path', 'Mapped heading', 'passed prop', 'The asynchronous expression has resolved', 'ES2024 regular expression sets', 'third edition', 'Markdown inside a component', 'emphasized text', '<del>strikethrough</del>']
    : ['用于核对 MDX 本地图片路径的色板', '自定义映射标题', '传入的属性', '异步表达式已完成', 'ES2024 正则集合', '第三版', '组件内的 Markdown', '插槽中的强调文本', '<del>删除线</del>'];
  for (const snippet of [...localized, 'data-mdx-kind="member"', 'data-mdx-list="records"', 'data-mdx-state="ready"', 'data-mdx-layout="frame"', 'data-mdx-mapped="heading"', 'data-mdx-adjacent="after"', 'data-footnote-ref', 'class="katex"']) {
    assert.ok(html.includes(snippet), snippet);
  }
  assert.doesNotMatch(html, /MDX 注释不应出现在生成的正文中|This MDX comment should be absent/);
}

// Compare article markup across translations. Ignore the text itself, localized
// heading IDs and the individual tokens emitted by the syntax highlighter.
function featureTree(node, inProse = false) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(a => [a.name, a.value]));
  const active = inProse || (attrs.class ?? '').split(' ').includes('prose-content');
  if (active && node.tagName === 'pre') return ['pre'];
  if (active && attrs.class === 'katex') return ['katex'];
  const children = (node.childNodes ?? []).flatMap(child => featureTree(child, active));
  if (!active || !node.tagName) return children;
  const semantics = Object.entries(attrs).filter(([key]) => ['align', 'start', 'checked', 'type', 'open'].includes(key));
  return [[node.tagName, semantics, children]];
}

async function checkEditions(dist, collection, checkContent) {
  const paths = [`/${collection}/test/`, `/${collection}/test-en/`];
  const pages = await Promise.all(paths.map(path => readFile(join(dist, path, 'index.html'), 'utf8')));
  for (const [index, language] of ['zh', 'en'].entries()) {
    const html = pages[index];
    assert.ok(html.includes(`data-content-language="${language}"`));
    assert.ok(html.includes(`data-alternate-language-url="${paths[1 - index]}"`));
    assert.match(html, /class="katex-html"[^>]*role="math"/);
    assert.doesNotMatch(html, /<math\b|class="katex-mathml"/);
    assert.ok(html.includes('href="/katex.css"'));
    assert.match(html, language === 'zh' ? /id="footnote-label"[^>]*>脚注<\/h2>/ : /id="footnote-label"[^>]*>Footnotes<\/h2>/);
    assert.ok(html.includes('data-i18n-aria-label-zh="返回脚注引用 1"'));
    assert.ok(html.includes('data-i18n-aria-label-en="Back to reference 1"'));
    checkContent(html, language);
  }
  assert.deepEqual(featureTree(parseFragment(pages[1])), featureTree(parseFragment(pages[0])), collection);
}

test('web fonts stay on the CDN and code and math are requested only where needed', async () => {
  const files = await readdir('dist/_astro');
  const output = await readdir('dist', { recursive: true });
  assert.deepEqual(output.filter(name => /\.(woff2?|[ot]tf)$/i.test(name)), []);
  const styles = await Promise.all(files.filter(name => name.endsWith('.css'))
    .map(name => readFile(join('dist/_astro', name), 'utf8')));
  const css = styles.join('\n');
  const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/gi)];
  assert.ok(faces.length);
  for (const [, face] of faces) {
    assert.match(face, /font-display:\s*swap/);
    assert.match(face, /url\(["']?https:\/\/cdn\.jsdelivr\.net\/npm\/@fontsource[^)]*\.woff2/);
  }
  const homepage = await readFile('dist/index.html', 'utf8');
  const post = await readFile('dist/blog/test/index.html', 'utf8');
  assert.match(homepage, /@fontsource\/noto-serif-sc@/);
  assert.match(homepage, /@fontsource\/noto-sans-sc@/);
  assert.doesNotMatch(homepage, /maplemono-normal-nf-cn@|katex\.css/);
  assert.match(post, /maplemono-normal-nf-cn@/);
  const katex = await readFile('dist/katex.css', 'utf8');
  const { version } = JSON.parse(await readFile('node_modules/katex/package.json', 'utf8'));
  assert.ok(katex.includes(`https://cdn.jsdelivr.net/npm/katex@${version}/dist/fonts/KaTeX_Main-Regular.woff2`));
  assert.doesNotMatch(katex, /url\(fonts\//);
  assert.match(css, /--font-mono:\s*["']?Maple Mono NF CN/);
});

test('both blog Markdown editions have the same features and link to their translations', () =>
  checkEditions('dist', 'blog', checkMarkdown));
test('both docs MDX editions have the same features and link to their translations', () =>
  checkEditions('dist', 'docs', checkMdx));

test('the same test articles also work as docs Markdown and blog MDX', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const cache = join(root, '.astro');
  await mkdir(cache, { recursive: true });
  const fixture = await mkdtemp(join(cache, 'content-matrix-'));
  try {
    const source = join(root, 'src');
    await cp(source, join(fixture, 'src'), {
      recursive: true,
      filter: path => resolve(path) !== resolve(source, 'content'),
    });
    for (const name of ['package.json', 'astro.config.mjs', 'tsconfig.json']) {
      await cp(join(root, name), join(fixture, name));
    }
    for (const [from, to, files] of [
      ['blog', 'docs', ['test.md', 'test-en.md', 'hero-test.png']],
      ['docs', 'blog', ['test.mdx', 'test-en.mdx', 'mdx-hero-test.png']],
    ]) {
      const target = join(fixture, 'src/content', to);
      await mkdir(target, { recursive: true });
      for (const file of files) await cp(join(source, 'content', from, file), join(target, file));
    }
    await promisify(execFile)(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build'], {
      cwd: fixture, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' }, timeout: 120_000,
    });
    await checkEditions(join(fixture, 'dist'), 'docs', checkMarkdown);
    await checkEditions(join(fixture, 'dist'), 'blog', checkMdx);
  } finally {
    assert.equal(dirname(resolve(fixture)), resolve(cache));
    await rm(fixture, { recursive: true, force: true });
  }
});
