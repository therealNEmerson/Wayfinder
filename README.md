# Wayfinder

Mobile wayfinding for a church campus. Map content is not yet available; the initial app is a runnable Expo shell.

## Mobile app setup

Requirements: Node.js LTS and [pnpm](https://pnpm.io/installation).

From the repository root:

```sh
pnpm --dir apps/mobile install --frozen-lockfile
pnpm --dir apps/mobile start
```

Open the project in Expo Go or use a configured iOS/Android simulator. Native simulator commands are:

```sh
pnpm --dir apps/mobile run ios
pnpm --dir apps/mobile run android
```

Run the app's checks from the repository root:

```sh
pnpm --dir apps/mobile run lint
pnpm --dir apps/mobile run typecheck
pnpm --dir apps/mobile test
```

The mobile app uses Expo SDK 58 and its supported React Native version. Install Expo/React Native native modules with `pnpm --dir apps/mobile exec expo install <package>` so package versions stay aligned with the SDK. `apps/mobile/pnpm-lock.yaml` is the authoritative dependency lockfile.
