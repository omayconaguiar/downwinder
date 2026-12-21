import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  source: { entry: { index: './src/index.ts' } },
  html: { template: './src/index.html', title: 'Downwinder', favicon: './src/favicon.svg' },
  server: { port: 3000, strictPort: true },
  output: {
    // Files load relative to wherever the page is served. Zephyr's `ze-cli doctor` asks for this.
    assetPrefix: 'auto',
    cssModules: { localIdentName: 'shell-[local]-[hash:base64:6]' },
  },
  // Rsbuild would also use the tsconfig paths to the remotes' source, and quietly bundle a remote
  // that is missing from the list below. This makes that an error.
  resolve: { aliasStrategy: 'prefer-alias' },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'shell',
      // These addresses are for local work. On deploy, Zephyr replaces each one with the address
      // of the remote's production environment, as "zephyr:dependencies" in package.json asks.
      // A remote released there reaches this page without rebuilding it. The names must match.
      remotes: {
        spots: 'spots@http://localhost:3001/mf-manifest.json',
        forecast: 'forecast@http://localhost:3002/mf-manifest.json',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      // The default strategy contacts every remote before React loads, so one dead remote would
      // leave the whole page blank. This one contacts a remote only when the page needs it. The
      // price is in development: an edit to a remote shows up here only after a reload.
      shareStrategy: 'loaded-first',
      dts: false,
    }),
    // Last, so it sees the finished federation setup. It uploads the build to Zephyr Cloud.
    withZephyr(),
  ],
});
