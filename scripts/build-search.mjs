import { glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, sep } from 'node:path';
import { parse, serialize } from 'parse5';
import * as pagefind from 'pagefind';

const output = 'dist';
const languages = ['zh', 'en'];
const indexes = new Map();
const counts = { zh: 0, en: 0 };

function checked(result) {
  if (result.errors.length) throw new Error(result.errors.join('\n'));
  return result;
}

// Interface pages have two static copies of each label. Give each index the
// same text its readers see, including the author profile and archive headings.
function localizePage(html, language) {
  const tree = parse(html);
  function localize(node) {
    if (!node.childNodes) return;
    node.childNodes = node.childNodes.filter(child => {
      const copy = child.attrs?.find(attr => attr.name === 'data-language-copy');
      if (!copy) return true;
      if (copy.value !== language) return false;
      child.attrs = child.attrs.filter(attr => attr.name !== 'data-pagefind-ignore');
      return true;
    });
    node.childNodes.forEach(localize);
  }
  localize(tree);
  return serialize(tree);
}

try {
  for (const language of languages) {
    const { index } = checked(await pagefind.createIndex({ forceLanguage: language, includeCharacters: '+#' }));
    indexes.set(language, index);
  }
  for await (const file of glob('**/index.html', { cwd: output })) {
    const html = await readFile(join(output, file), 'utf8');
    if (!/<[^>]+\sdata-pagefind-body(?:\s|=|>)/.test(html)) continue;
    const url = '/' + file.split(sep).join('/').replace(/index\.html$/, '');
    const authored = /<html\b[^>]*\sdata-content-language="(zh|en)"/i.exec(html)?.[1];
    for (const language of authored ? [authored] : languages) {
      const content = authored ? html : localizePage(html, language);
      checked(await indexes.get(language).addHTMLFile({ url, content }));
      counts[language]++;
    }
  }
  for (const [language, index] of indexes) {
    const { files } = checked(await index.getFiles());
    for (const { path, content } of files) {
      // The custom UI uses the shared JS entry and each index's own worker/data.
      if (path === 'pagefind.js' && language !== 'zh') continue;
      if (/^pagefind-(?:ui|component-ui|modular-ui|highlight)\./.test(path)) continue;
      const target = path === 'pagefind.js' ? join(output, 'pagefind', path) : join(output, 'pagefind', language, path);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, content);
    }
    console.log(`Pagefind ${language}: ${counts[language]} pages`);
  }
} finally {
  await pagefind.close();
}
