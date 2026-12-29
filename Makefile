PORT ?= 8000
PREVIEW_PORT ?= 8001
BIN := node_modules/.bin

.PHONY: help setup dev build preview test watch check browser ci format clean
help:
	@grep -E '^[a-z]+:.*##' Makefile | awk -F ':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

setup: ## Install locked test tools and Chromium
	npm ci
	$(BIN)/playwright install chromium

dev: ## Serve src without offline caching
	python3 -m http.server $(PORT) --bind 127.0.0.1 --directory src

build: ## Recreate dist with offline support
	node scripts/build.mjs

preview: build ## Serve the production build
	python3 -m http.server $(PREVIEW_PORT) --bind 127.0.0.1 --directory dist

test: ## Run Node tests without installing packages
	node --test test/*.cjs

watch: ## Rerun affected tests on changes
	node --test --watch test/*.cjs

check: test ## Check syntax and formatting
	@for file in src/*.js scripts/*.mjs; do node --check "$$file" || exit 1; done
	$(BIN)/prettier --check src scripts test browser playwright.config.cjs

browser: build ## Test the built games offline in Chromium
	$(BIN)/playwright test

ci: check browser ## Run the full pipeline

format: ## Format source and tests
	$(BIN)/prettier --write src scripts test browser playwright.config.cjs

clean: ## Remove generated output
	rm -rf dist test-results playwright-report
