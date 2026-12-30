PORT ?= 8000
PREVIEW_PORT ?= 8001
BIN := node_modules/.bin

.PHONY: help setup dev build preview test watch check typecheck browser ci format clean
help:
	@grep -E '^[a-z]+:.*##' Makefile | awk -F ':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

setup: ## Install locked test tools and Chromium
	npm ci
	$(BIN)/playwright install chromium

dev: ## Serve src without offline caching
	$(BIN)/vite --host 127.0.0.1 --port $(PORT) --strictPort

build: ## Recreate dist with offline support
	node scripts/build.ts

preview: build ## Serve the production build
	python3 -m http.server $(PREVIEW_PORT) --bind 127.0.0.1 --directory dist

test: build ## Run Node tests and verify offline inventory
	node --test test/*.test.ts

watch: ## Rerun affected rule tests on changes
	node --test --watch $(filter-out test/offline.test.ts,$(wildcard test/*.test.ts))

typecheck: ## Check games, service worker, build and tests
	$(BIN)/tsc -p tsconfig.json
	$(BIN)/tsc -p tsconfig.worker.json
	$(BIN)/tsc -p tsconfig.tools.json

check: typecheck test ## Check types, rules and formatting
	$(BIN)/prettier --check src scripts test browser playwright.config.ts vite.config.ts tsconfig*.json

browser: build ## Test the built games offline in Chromium
	$(BIN)/playwright test

ci: check browser ## Run the full pipeline

format: ## Format source and tests
	$(BIN)/prettier --write src scripts test browser playwright.config.ts vite.config.ts tsconfig*.json

clean: ## Remove generated output
	rm -rf dist test-results playwright-report
