.SUFFIXES:
.PHONY: help install dev build test typecheck lint \
	app-install app-start app-android app-ios app-web app-lint \
	cli-install cli-build cli-dev cli-test \
	manager-install manager-dev manager-start manager-test \
	proxy-install proxy-dev proxy-start proxy-test \
	pty-build pty-dev pty-test

.DEFAULT_GOAL := help

help:
	@echo "Usage: make <target>"
	@echo ""
	@echo "Workspace"
	@echo "  install            Install deps for app, cli, manager, and proxy"
	@echo "  dev                Start proxy + app dev servers in parallel"
	@echo "  build              Build cli + release pty binary"
	@echo "  typecheck          Run TypeScript typecheck across JS/TS packages"
	@echo "  test               Run tests across app, cli, manager, proxy, and pty"
	@echo "  lint               Lint app"
	@echo ""
	@echo "App        (app/ - Expo / React Native)"
	@echo "  app-install        npm install"
	@echo "  app-start          Expo dev server"
	@echo "  app-android        Run on Android"
	@echo "  app-ios            Run on iOS"
	@echo "  app-web            Expo web mode"
	@echo "  app-lint           ESLint via Expo"
	@echo ""
	@echo "CLI        (cli/ - Node + TypeScript)"
	@echo "  cli-install        npm install"
	@echo "  cli-build          tsc compile"
	@echo "  cli-dev            Build + run"
	@echo "  cli-test           Run CLI tests"
	@echo ""
	@echo "Server     (server/ - Bun + Rust services)"
	@echo "  manager-install    bun install"
	@echo "  manager-dev        Dev server with --watch"
	@echo "  manager-start      Production start"
	@echo "  manager-test       Run manager tests"
	@echo "  proxy-install      bun install"
	@echo "  proxy-dev          Dev server with --watch"
	@echo "  proxy-start        Production start"
	@echo "  proxy-test         Run proxy tests"
	@echo "  pty-build          cargo build --release"
	@echo "  pty-dev            cargo build (debug)"
	@echo "  pty-test           Run PTY Rust unit tests"

# ─── Top-level ─────────────────────────────────────────────────────

install: app-install cli-install manager-install proxy-install

dev:
	$(MAKE) -j2 proxy-dev app-start

build: cli-build pty-build

typecheck:
	cd app && npm run typecheck
	cd cli && npm run typecheck
	cd server/manager && npm run typecheck
	cd server/proxy && npm run typecheck

test: cli-test manager-test proxy-test pty-test
	cd app && bun run test

lint: app-lint

# ─── App ───────────────────────────────────────────────────────────

app-install:
	cd app && npm install

app-start:
	cd app && npm run start

app-android:
	cd app && npm run android

app-ios:
	cd app && npm run ios

app-web:
	cd app && npm run web

app-lint:
	cd app && npm run lint

# ─── CLI ───────────────────────────────────────────────────────────

cli-install:
	cd cli && npm install

cli-build:
	cd cli && npm run build

cli-dev:
	cd cli && npm run dev

cli-test:
	cd cli && npm test

# ─── Server: Manager ───────────────────────────────────────────────

manager-install:
	cd server/manager && bun install

manager-dev:
	cd server/manager && bun run dev

manager-start:
	cd server/manager && bun run start

manager-test:
	cd server/manager && npm test

# ─── Server: Proxy ─────────────────────────────────────────────────

proxy-install:
	cd server/proxy && bun install

proxy-dev:
	cd server/proxy && bun run dev

proxy-start:
	cd server/proxy && bun run start

proxy-test:
	cd server/proxy && npm test

# ─── Server: PTY ───────────────────────────────────────────────────

pty-build:
	cd server/pty && cargo build --release

pty-dev:
	cd server/pty && cargo build

pty-test:
	cd server/pty && cargo test
