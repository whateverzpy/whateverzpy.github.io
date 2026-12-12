const form = document.querySelector('.search-form');
const input = form.elements.q;
const clear = form.querySelector('[type="reset"]');
const scopes = [...document.querySelectorAll('[data-scope]')];
const summary = document.querySelector('[data-search-summary]');
const results = document.querySelector('[data-search-results]');
const topics = document.querySelector('[data-topics]');
const more = document.querySelector('[data-search-more]');
const base = import.meta.env.BASE_URL;
const languages = ['zh', 'en'];
const batchSize = 8;
const language = () => document.documentElement.dataset.language === 'en' ? 'en' : 'zh';
const copy = (zh, en) => language() === 'en' ? en : zh;
const categoryNames = { Blog: ['文章', 'Post'], Docs: ['文档', 'Docs'], Site: ['页面', 'Page'] };
let engines;
let generation = 0;
let timer;
let composing = false;
let scope = 'all';
let hits = [];
let cursor = 0;
let matches = new Map();

function openIndexes() {
  // Pagefind shares a worker within each JS module. Chinese segmentation and
  // English stemming need independent WASM memory. Fragments give each index
  // its own module instance while both imports use the same HTTP resource.
  engines ??= Promise.all(languages.map(async lang => {
    const api = await import(/* @vite-ignore */ `${base}pagefind/pagefind.js#${lang}`);
    const index = api.createInstance({ basePath: `${base}pagefind/${lang}/`, baseUrl: base, excerptLength: 26 });
    return { lang, index };
  })).catch(error => { engines = undefined; throw error; });
  return engines;
}

function syncControls() {
  clear.hidden = !input.value;
  topics.hidden = Boolean(input.value.trim());
  for (const button of scopes) button.setAttribute('aria-pressed', String(button.dataset.scope === scope));
}

function updateUrl() {
  const url = new URL(location.href);
  const query = input.value.trim();
  if (query) url.searchParams.set('q', query); else url.searchParams.delete('q');
  if (scope !== 'all') url.searchParams.set('scope', scope); else url.searchParams.delete('scope');
  history.replaceState(history.state, '', url);
}

function resultItem(data) {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = data.url;
  link.lang = data.lang;
  link.className = 'search-result-title';
  link.textContent = data.meta.title || data.url;
  const meta = document.createElement('p');
  meta.className = 'search-result-meta';
  const category = categoryNames[data.meta.category] ?? categoryNames.Site;
  const date = data.meta.published && new Date(data.meta.published + 'T00:00:00Z');
  const formatted = date && Number.isFinite(date.valueOf()) ? new Intl.DateTimeFormat(language(), { dateStyle: 'medium', timeZone: 'UTC' }).format(date) : '';
  meta.textContent = [copy(...category), data.lang === 'en' ? 'English' : '中文', formatted, data.meta.author].filter(Boolean).join(' · ');
  li.append(meta, link);
  const excerpt = document.createElement('p');
  excerpt.className = 'search-result-excerpt';
  excerpt.lang = data.lang;
  const template = document.createElement('template');
  template.innerHTML = data.excerpt ?? '';
  for (const node of template.content.childNodes) {
    if (node.nodeName === 'MARK') {
      const mark = document.createElement('mark');
      mark.textContent = node.textContent;
      excerpt.append(mark);
    } else {
      excerpt.append(node.textContent);
    }
  }
  li.append(excerpt);
  return li;
}

function showResults(query) {
  results.replaceChildren(...Array.from(matches.values(), resultItem));
  const count = matches.size;
  const complete = cursor >= hits.length;
  more.hidden = complete;
  summary.textContent = count
    ? copy(`${complete ? '找到' : '已显示'} ${count} 个结果`, `${count} result${count === 1 ? '' : 's'} ${complete ? 'found' : 'shown'}`)
    : copy(`没有找到“${query}”。试试更短的关键词或其他搜索范围。`, `No matches for “${query}”. Try a shorter term or a different scope.`);
}

async function loadBatch(id, query) {
  const target = matches.size + batchSize;
  more.disabled = true;
  while (cursor < hits.length && matches.size < target) {
    const batch = hits.slice(cursor, cursor + batchSize);
    const loaded = await Promise.all(batch.map(async ({ hit, lang }) => ({ ...await hit.data(), lang })));
    if (id !== generation) return;
    cursor += batch.length;
    for (const data of loaded) {
      const translation = data.meta.translationKey ?? data.meta.translationkey;
      const key = translation ? `${data.meta.category}:${translation}` : data.url;
      if (!matches.has(key) || data.lang === language()) matches.set(key, data);
    }
  }
  if (id === generation) { showResults(query); more.disabled = false; }
}

function failed(id, error) {
  if (id !== generation) return;
  console.warn('Pagefind search failed', error);
  const broken = engines;
  engines = undefined;
  broken?.then(indexes => Promise.allSettled(indexes.map(({ index }) => index.destroy()))).catch(() => {});
  summary.textContent = copy('暂时无法加载搜索索引，请重试。', 'The search index could not be loaded. Try again.');
  more.disabled = false;
}

async function search(id, query) {
  try {
    const indexes = await openIndexes();
    if (id !== generation) return;
    const options = scope === 'all' ? {} : { filters: { section: scope } };
    const groups = await Promise.all(indexes.map(async ({ lang, index }) => {
      const found = await index.search(query.normalize('NFKC'), options);
      return found.results.map((hit, rank) => ({ hit, rank, lang }));
    }));
    if (id !== generation) return;
    // Scores belong to different language corpora. Preserve each index's order.
    const preferred = /\p{Script=Han}/u.test(query) ? 'zh' : language();
    hits = groups.flat().sort((a, b) => a.rank - b.rank || Number(b.lang === preferred) - Number(a.lang === preferred));
    await loadBatch(id, query);
  } catch (error) { failed(id, error); }
}

function refresh(delay = 0) {
  const id = ++generation;
  clearTimeout(timer);
  syncControls();
  updateUrl();
  const query = input.value.trim();
  cursor = 0;
  matches = new Map();
  hits = [];
  results.replaceChildren();
  more.hidden = true;
  summary.textContent = query ? copy('正在搜索…', 'Searching…') : '';
  if (query) timer = setTimeout(() => search(id, query), delay);
}

function readUrl() {
  const params = new URLSearchParams(location.search);
  input.value = params.get('q') ?? '';
  scope = scopes.some(b => b.dataset.scope === params.get('scope')) ? params.get('scope') : 'all';
  refresh();
}
input.addEventListener('compositionstart', () => { composing = true; ++generation; clearTimeout(timer); });
input.addEventListener('compositionend', () => { composing = false; refresh(); });
input.addEventListener('input', event => { if (!composing && !event.isComposing) refresh(150); });
form.addEventListener('submit', event => { event.preventDefault(); if (!composing) refresh(); });
form.addEventListener('reset', event => { event.preventDefault(); input.value = ''; refresh(); input.focus(); });
for (const button of scopes) button.addEventListener('click', () => { scope = button.dataset.scope; refresh(); });
more.addEventListener('click', () => { const id = generation; loadBatch(id, input.value.trim()).catch(error => failed(id, error)); });
window.addEventListener('zlogpro:language-change', () => refresh());
window.addEventListener('popstate', readUrl);
readUrl();
