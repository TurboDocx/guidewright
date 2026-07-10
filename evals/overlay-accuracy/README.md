# Red-box accuracy harness

The behavioral evals in `../evals.json` check the agent's *decisions* (which driver,
which method, worktree isolation). They can't check the one thing that only shows up
against a real browser: **does the injected red box actually land on the target?**
This harness does, and it's the guard against the classic Playwright failure where a
coordinate-placed box drifts off the element once the page scrolls.

## What it proves

It runs the exact overlay function from
`../../skills/guidewright-capture/references/overlay.md` and drives it two ways that
mirror how each MCP hands the live element to the injected function:

| Driver | How the element reaches the function | Models |
|--------|--------------------------------------|--------|
| `chrome` | `elementHandle.evaluate(fn, handle)` | `evaluate_script` + `uid` |
| `playwright` | `locator.evaluate((element) => fn(element))` | `browser_evaluate` + `ref` |

For a **scrolled** target on a long page **with a sticky header**, across
device-pixel-ratio 1 and 2 and `css`/`device` scale, it asserts the overlay lands
**< 0.5px** off the element on every combination (8 in total). It also writes a
`shot-*.png` per case for a visual spot-check — the box should hug the button, never
the sticky header.

## Run it (on-demand)

```bash
cd evals/overlay-accuracy
npm i                 # installs playwright-core
node overlay-accuracy.mjs
```

It auto-discovers Playwright's Chromium; if none is installed, run
`npx playwright install chromium` first. Exit code is non-zero if any case drifts.

This is a mechanism check — it needs no app and no MCP, so it's the cheap way to
confirm the red box still lands dead-on after changing the overlay snippet, and to
confirm a new driver behaves like the others before trusting it in a real walk.
