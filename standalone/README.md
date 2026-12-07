# KodoPocket

**Standalone On-Device OpenCode AI Workspace for Android (`dev.kodorun.pocket`)**

KodoPocket is the standalone companion edition in the [KodoRun](https://kodorun.vercel.app) ecosystem. It runs a full **Ubuntu 24.04** container (`proot`, no root required) and **`opencode serve`** directly inside your Android phone — letting the agent write and execute code, preview live websites, generate charts/SVGs, run parallel subagent teams, push GitHub PRs, and use on-device Phone Tools without needing a computer.

- **Website:** [https://kodorun.vercel.app/pocket](https://kodorun.vercel.app/pocket)
- **Main PC Bridge Edition:** See `../app` and `../cli` (`dev.kodorun.app` + `npx kodorun-cli`)

## Build

Requires **JDK 21** and Android SDK (`compileSdk 36`, `targetSdk 28` intentionally for Termux-style `proot` binary execution):

```bash
./gradlew :app:testDebugUnitTest
./gradlew :app:assembleRelease
```

## License

Application source code is MIT (see [LICENSE](./LICENSE)). Compiled `proot` and `libtalloc` libraries in `app/src/main/jniLibs/` come from Termux (GPL-2.0 / LGPL-3.0).
