import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build, transform } from 'esbuild';

/** Minified and gzipped byte counts, measured from the built packages. */
export interface Metrics {
  /** Published version of the `hydrateless` package. */
  version: string;
  /** The whole stylesheet, `hydrateless.min.css`. */
  allCss: number;
  /** `reset.css`, `tokens.css`, and `theme.css` together. */
  foundationCss: number;
  /** One component stylesheet, keyed by docs slug. */
  css: Record<string, number>;
  /** One enhancer with everything it imports, keyed by enhancer name. */
  js: Record<string, number>;
  /** The lazy auto-loader before it fetches any enhancer. */
  auto: number;
  /** The self-contained CDN script with every enhancer inlined. */
  cdn: number;
}

declare const data: Metrics;
export { data };

const packages = new URL('../../../', import.meta.url);
const path = (relative: string): string => fileURLToPath(new URL(relative, packages));
const gzip = (source: string | Uint8Array): number => gzipSync(source, { level: 9 }).length;

/** Bundle an ESM entry the way an app would, then gzip it. */
async function measureJs(entry: string, external: string[] = []): Promise<number> {
  const { outputFiles } = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'esnext',
    write: false,
    external,
    // Side-effect-free chunk imports are expected to drop out.
    logLevel: 'error',
  });
  return gzip(outputFiles[0].contents);
}

async function measureCss(files: string[]): Promise<number> {
  const source = files.map((file) => readFileSync(file, 'utf8')).join('\n');
  const { code } = await transform(source, { loader: 'css', minify: true, target: 'esnext' });
  return gzip(code);
}

export default {
  watch: ['../../../hydrateless/dist/*.css', '../../../enhancers/dist/*/index.js'],
  async load(): Promise<Metrics> {
    const cssDir = path('hydrateless/dist/');
    if (!existsSync(cssDir)) {
      throw new Error('Build the packages first (npm run build): the docs measure their output.');
    }
    const foundation = ['reset.css', 'tokens.css', 'theme.css'];
    const bundles = new Set([...foundation, 'hydrateless.css', 'components.css', 'behavior.css']);
    const css: Record<string, number> = {};
    for (const file of readdirSync(cssDir)) {
      if (!file.endsWith('.css') || file.endsWith('.min.css') || bundles.has(file)) continue;
      css[file.slice(0, -4)] = await measureCss([cssDir + file]);
    }

    const jsDir = path('enhancers/dist/');
    const js: Record<string, number> = {};
    for (const entry of readdirSync(jsDir, { withFileTypes: true })) {
      const file = `${jsDir}${entry.name}/index.js`;
      if (entry.name === 'core' || !entry.isDirectory() || !existsSync(file)) continue;
      js[entry.name] = await measureJs(file);
    }

    return {
      version: JSON.parse(readFileSync(path('hydrateless/package.json'), 'utf8')).version,
      allCss: gzip(readFileSync(`${cssDir}hydrateless.min.css`)),
      foundationCss: await measureCss(foundation.map((file) => cssDir + file)),
      css,
      js,
      auto: await measureJs(path('auto/dist/index.js'), ['@hydrateless/enhancers/*']),
      cdn: gzip(readFileSync(path('auto/dist/hydrateless.js'))),
    };
  },
};
