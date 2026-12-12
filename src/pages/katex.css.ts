import css from 'katex/dist/katex.min.css?raw';
import { version } from 'katex/package.json';

// Keep the layout CSS available offline. Only used math faces go to the CDN.
const fonts = `https://cdn.jsdelivr.net/npm/katex@${version}/dist/fonts/`;
const stylesheet = css.replaceAll('url(fonts/', `url(${fonts}`).replaceAll('font-display:block', 'font-display:swap');

export function GET() {
	return new Response(`@layer base{${stylesheet}}`, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
}
