/**
 * Fails the build when the host still points at a localhost remote, because Zephyr couldn't find
 * it or because a name doesn't match. Zephyr only prints a warning then, and uploads the host
 * anyway. This runs after that upload, so it can't stop it, but a failed build keeps the broken
 * version from being released.
 */
import { readFileSync } from 'node:fs';

interface FederationManifest {
  remotes: { alias: string; entry: string }[];
}

if (process.env.ZE_DISABLED !== 'true') {
  const { remotes }: FederationManifest = JSON.parse(readFileSync('dist/mf-manifest.json', 'utf8'));
  const local = remotes.filter(({ entry }) => entry.includes('//localhost'));
  if (local.length > 0) {
    const names = local.map(({ alias }) => alias).join(' and ');
    console.error(`Still pointing at localhost: ${names}. Don't release this version.`);
    process.exit(1);
  }
}
