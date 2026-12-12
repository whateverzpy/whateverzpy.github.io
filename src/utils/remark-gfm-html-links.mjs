import { visit } from 'unist-util-visit';

// GFM §6.11. Filter raw HTML only, leaving code and MDX JSX untouched.
const disallowed = /<(?=\/?(?:title|textarea|style|xmp|iframe|noembed|noframes|script|plaintext)(?=[\t\n\f\r />]))/gi;

export function remarkGfmHtmlLinks() {
  return (tree, file) => {
    visit(tree, 'html', node => { node.value = node.value.replace(disallowed, '&lt;'); });
    const source = String(file);
    // remark-gfm recognizes the bare email portion. GFM §6.9 also includes
    // an immediately preceding mailto:/xmpp: and an optional XMPP resource.
    visit(tree, 'link', (link, index, parent) => {
      const before = parent?.children[index - 1];
      if (before?.type !== 'text' || !link.url.startsWith('mailto:')) return;
      const scheme = before.value.match(/(?:^|[^\w])((?:mailto|xmpp):)$/i)?.[1];
      const address = link.url.slice(7);
      const start = link.position?.start.offset;
      const end = link.position?.end.offset;
      if (!scheme || start == null || end == null || source.slice(start, end) !== address ||
          source.slice(start - scheme.length, start) !== scheme) return;
      const after = parent.children[index + 1];
      let resource = '';
      if (scheme.toLowerCase() === 'xmpp:' && after?.type === 'text') {
        // An email-shaped XMPP resource can itself become a generated link.
        // Only rejoin it when the original Markdown is one contiguous address.
        const tail = parent.children[index + 2];
        if (after.value === '/' && tail?.type === 'link' && tail.url.startsWith('mailto:')) {
          const suffix = '/' + tail.url.slice(7);
          if (source.startsWith(suffix, end)) {
            resource = suffix;
            parent.children.splice(index + 1, 2);
          }
        }
        if (!resource) {
          resource = after.value.match(/^\/[A-Za-z0-9@.]+/)?.[0] ?? '';
          after.value = after.value.slice(resource.length);
        }
      }
      before.value = before.value.slice(0, -scheme.length);
      link.url = scheme.toLowerCase() + address + resource;
      link.children = [{ type: 'text', value: scheme + address + resource }];
    });
  };
}
