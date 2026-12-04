// import { hmrPlugin, presets } from '@open-wc/dev-server-hmr';

/** Use Hot Module replacement by adding --hmr to the start command */
const hmr = process.argv.includes('--hmr');
import nodeResolve from '@rollup/plugin-node-resolve';
import { readFile } from 'node:fs/promises';

export default /** @type {import('@web/dev-server').DevServerConfig} */ ({
  open: '/',
  watch: !hmr,
  /** Resolve bare module imports */
  nodeResolve: true,
  rootDir: 'packages/leavittbook',

  /** Compile JS for older browsers. Requires @web/dev-server-esbuild plugin */
  // esbuildTarget: 'auto'

  /** Set appIndex to enable SPA routing */
  appIndex: 'packages/leavittbook/index.html',

  middleware: [
    // LeavittBook links the package theme as ./leavitt-theme.css, the name sites copy it to. Serve it from the source so
    // edits to the theme show on reload.
    async (ctx, next) => {
      if (ctx.path !== '/leavitt-theme.css') return next();
      ctx.type = 'text/css';
      ctx.body = await readFile(new URL('./packages/web/leavitt/theme/theme.css', import.meta.url), 'utf8');
    },
  ],

  plugins: [
    nodeResolve(),
    /** Use Hot Module Replacement by uncommenting. Requires @open-wc/dev-server-hmr plugin */
    // hmr && hmrPlugin({ exclude: ['**/*/node_modules/**/*'], presets: [presets.litElement] }),
  ],

  // See documentation for all available options
});
