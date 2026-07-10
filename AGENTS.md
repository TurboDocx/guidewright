# AGENTS.md

Guidance for working on the **Guidewright** skill bundle.

## What this repo is

Two Agent Skills for end-user product documentation, bundled for the skills.sh marketplace (modeled on `TurboDocx/quickstart`):

- `skills/guidewright-capture/` — drives a live web app UI (Chrome DevTools or Playwright MCP), screenshots each step with an accurate red click-target box, authors/refreshes the how-to page. The red-box mechanism, and the Chrome↔Playwright tool mapping, is in `references/overlay.md`.
- `skills/guidewright-review/` — reviews a doc by walking its path in the live product; rubric in `references/lenses.md`.

## Conventions

- Each skill is a directory under `skills/` with a `SKILL.md` (YAML frontmatter `name` + `description`, then the instructions) and optional `references/`.
- The `name` in each `SKILL.md` frontmatter is the invocation handle (`guidewright-capture`, `guidewright-review`) — keep it in sync with the directory name.
- `description` is the primary trigger surface (what an agent matches on) — keep it specific and keyword-rich (documentation, screenshots, user guide, how-to, docs review, etc.).
- The skills are **product-agnostic**: refer to "the product/app" and "your docs", not a specific company, so others can use them.
- Bundle metadata lives in `.claude-plugin/plugin.json` (plugin) and `skills.sh.json` (marketplace groupings). Bump `version` in `plugin.json` on release.

## The red box (capture skill)

Accuracy comes from the evaluate call (Chrome DevTools `evaluate_script` / Playwright `browser_evaluate`) receiving the same snapshot element (`uid` / `ref`) used to click as a live element handle, then injecting a fixed-position red-border overlay sized to its `getBoundingClientRect()`. Viewport screenshot (never `fullPage`) + `scrollIntoView` + raw rect = dead-on. Box by DOM injection, never from coordinates. Full snippet and driver mapping in `guidewright-capture/references/overlay.md`.

## Safety when driving the UI

Two isolation concerns. **Filesystem:** author docs in an isolated git worktree so parallel agents don't clobber each other's files. **Browser:** reuse the open page; don't kill/relaunch the shared profile; one driver at a time. Get credentials from the user; never read `.env` or other secret files.
