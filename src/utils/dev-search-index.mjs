import { execFile } from 'node:child_process';
import { resolve, sep } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

// The production index uses the rendered HTML. Build it on the first search
// in the dev server and refresh it when the source of a page changes.
export function devSearchIndex() {
  return {
    name: 'zlog-dev-search',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      const source = resolve(root, 'src') + sep;
      let dirty = true;
      let build = Promise.resolve();
      server.watcher.on('all', (_, file) => {
        if (resolve(file).startsWith(source)) dirty = true;
      });
      server.middlewares.use(async (request, _response, next) => {
        if (!request.url?.startsWith('/pagefind/')) return next();
        if (dirty) {
          dirty = false;
          build = build.catch(() => {}).then(() => run(process.execPath, ['--run', 'build'], { cwd: root }));
        }
        try {
          await build;
          request.url = '/dist' + request.url;
          next();
        } catch (error) {
          dirty = true;
          next(error);
        }
      });
    },
  };
}
