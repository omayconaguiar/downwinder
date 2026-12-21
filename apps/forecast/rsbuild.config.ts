import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { withZephyr } from 'zephyr-rsbuild-plugin';

export default defineConfig({
  source: { entry: { index: './src/index.ts' } },
  html: { template: './src/index.html', title: 'Downwinder: forecast' },
  // Locally the host runs on another port, so the browser needs permission to load from here.
  server: { port: 3002, strictPort: true, cors: { origin: 'http://localhost:3000' } },
  output: {
    // Chunks load from wherever this remote is deployed, not from the page that uses it.
    assetPrefix: 'auto',
    // The default class names don't include the app, so two remotes could end up with the same one.
    cssModules: { localIdentName: 'forecast-[local]-[hash:base64:6]' },
  },
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'forecast',
      filename: 'remoteEntry.js',
      exposes: { './WindForecast': './src/WindForecast.tsx' },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      // The host is in this repo and typechecks against the source, so no type archive is needed.
      dts: false,
    }),
    // Last, so it sees the finished federation setup. It uploads the build to Zephyr Cloud.
    withZephyr(),
  ],
});
