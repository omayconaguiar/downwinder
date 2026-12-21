# Downwinder

A wind board for the kitesurf route along the Ceará coast in Brazil. The page is three separate deployments on Zephyr Cloud, put together in the browser by Module Federation.

**[Open the live app](https://production-shell-downwinder-omayconaguiar-ze.zephyrcloud.app)** and turn on "Show seams" to see the version of each part and where it was loaded from.

**[Watch the demo](https://github.com/omayconaguiar/downwinder/releases/tag/demo-video)** (2 min 59 s, turn the sound on) for the steps that made it work, the deployment workflow, and the application running.

![The page with its seams showing: the chart and the forecast are outlined, each labelled with its version and address](docs/seams.png)

| Folder | What it is | What it owns |
| --- | --- | --- |
| `apps/shell` | The host | Layout, colours, the chosen beach, and what happens when a remote fails |
| `apps/spots` | A remote that exposes `./SpotChart` | The chart, and the wind at every beach right now |
| `apps/forecast` | A remote that exposes `./WindForecast` | The hourly forecast for one beach |
| `packages/kit` | A plain workspace package | The wind symbol and the `Spot` type, bundled into each app that uses them |

## What happens when the page opens

1. The browser loads the shell. The runtime plugin that Zephyr added to it reads the shell's `zephyr-manifest.json`, which lists where each remote lives.
2. The shell imports `spots/SpotChart` and `forecast/WindForecast`. Module Federation loads each one from its own deployment, and both use the copy of React the shell already loaded.
3. Picking a beach in the chart calls `onSelect`. The shell keeps the choice and hands it to the forecast. The remotes never talk to each other.

## Run it locally

You need Node 24, pnpm 10 and, for the end-to-end tests, Chrome. You don't need a Zephyr account: these commands set `ZE_DISABLED=true`, so nothing is uploaded.

```bash
pnpm install
pnpm dev                       # http://localhost:3000

pnpm typecheck
pnpm test
pnpm build:local && pnpm e2e
```

## Deploy it

With Zephyr, a build is a deployment. `withZephyr()` uploads the output to Zephyr's own hosting, the default integration, so there is no cloud account to connect. The organization, project and app names come from the Git remote and each `package.json`, so fork this repository first to deploy your own copy.

The first time, the order matters, because the shell can only point at remotes that exist:

1. Run `pnpm --filter spots build`, then `pnpm --filter forecast build`. The first one asks you to sign in.
2. In the Zephyr dashboard, give each remote an environment called `production` that serves the version you just built (DevOps, Environments, New Environment, with Version as the channel).
3. Run `pnpm --filter shell build` and give the shell a `production` environment too.

After that, `pnpm build` builds all three in the right order.

### Releasing a new version of one remote

1. Raise `version` in `apps/forecast/package.json`. The seam label shows this number.
2. Run `pnpm --filter forecast build`. This uploads the version, and nobody sees it yet.
3. In the dashboard, open the forecast's Versions and deploy the new one to `production`. The live page shows it on the next load.

To undo a release, open DevOps, Redeployment and redeploy the older version. The shell isn't rebuilt in either direction. It asks for `zephyr:forecast@production`, so its manifest holds the address of that environment and not of one fixed version.

## Decisions

**One dead remote can't take the page down.** Module Federation's default share strategy, `version-first`, contacts every remote before React loads, so an unreachable remote leaves the page blank. The shell uses `loaded-first` and gives each remote its own `Suspense` and error boundary. `e2e/downwinder.spec.ts` turns each remote off and checks that the rest still works.

**A missing remote fails the build.** When Zephyr can't find a remote it prints a warning and still uploads the host, with the remote's localhost address inside. That is on purpose, so a host can be built before its remotes. The [docs](https://docs.zephyr-cloud.io/features/automation) say `ZE_FAIL_BUILD` covers remote lookups, but in plugin version 1.11.0 a lookup only fails the build when Zephyr can't be reached, not when the remote doesn't exist. `apps/shell/check-remotes.ts` covers that case.

**The shell is typechecked against the remotes' source.** `paths` in `apps/shell/tsconfig.json` point at the sibling folders, so changing a remote's props breaks `pnpm typecheck` before anything is deployed. Rsbuild would also use those paths to bundle the source, so the shell turns that off with `resolve.aliasStrategy`. With the apps in separate repositories, I would use the type archives that Module Federation generates instead.

**The kit is a package, not a remote.** The wind symbol is small, rarely changes, and should match the code that uses it, so each app bundles its own copy. The chart and the forecast change on their own schedule, so they are remotes.

**Class names carry the app's name.** By default they are built from the file path and the class name only, so two remotes could produce the same one and restyle each other.

## Limits

- Types only protect the build. A released remote is used by shells that were built earlier, so its props can gain optional fields but can't change meaning. A breaking change needs a new expose next to the old one.
- Releasing is a manual step in the dashboard. A next step would be to deploy from CI with a Zephyr CI token and let `production` follow a tag for builds of `main`.

## Credits

Wind data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Coastline by [Natural Earth](https://www.naturalearthdata.com/) (public domain). Typeface: [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) (SIL Open Font License).
