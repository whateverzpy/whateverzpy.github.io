// Index equivalent topic names alongside authored tags. Only the original
// tag is displayed on the article. These terms are consumed at build time.
const topics = [
  ['编译原理', 'compiler', 'compilers', 'compilation'],
  ['数据库', 'database', 'databases'],
  ['人工智能', 'AI', 'artificial intelligence'],
  ['离散数学', 'discrete mathematics'],
  ['C 语言', 'C programming'],
  ['机试', 'coding exam'],
  ['保研', 'postgraduate recommendation'],
];

const aliases = new Map<string, string>();
for (const terms of topics) {
  for (const term of terms) {
    aliases.set(term.toLowerCase(), terms.filter(other => other !== term).join(' '));
  }
}

export function searchAliases(tag: string) {
  return aliases.get(tag.trim().toLowerCase());
}
