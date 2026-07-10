---
name: guidewright-capture
description: >-
  Generate or refresh user documentation for any web app by driving its live UI
  with Chrome DevTools MCP, capturing screenshots, and drawing accurate red boxes
  around the exact element each step tells the user to click. Use whenever the
  user wants to document a feature, write a "how to" / step-by-step guide, refresh
  stale screenshots after a UI change, turn a PR or code diff into docs, or add
  annotated click-target screenshots to a docs site. Trigger even when the user
  just says "document this feature", "make a guide for X", "update the screenshots
  for the settings page", or "the UI changed, fix the docs" without naming this
  skill.
---

# Guidewright Capture

Produce step-by-step documentation pages for a web app where every step has a
screenshot with a **red box drawn around the precise element the user is told to
click**. The box is rendered into the live page (not painted onto the image
afterward), so it scales with the screenshot and lands exactly on the target —
no pixel-coordinate guessing.

This skill is product-agnostic: it documents whatever app you point it at, into
whatever docs site you keep. It assumes a Docusaurus-style docs repo by default;
adapt the paths and conventions to your own setup.

## Four principles that override everything else

1. **Document the path a real user actually takes.** Features usually have more
   than one way in (a toolbar button, a right-click menu, a keyboard shortcut, a
   settings deep-link). Pick the **most relevant, most discoverable** path — the
   one the typical user reaches for first — not whichever element happens to be
   easiest to click in automation. If you find a shorter or more obvious route
   than the one you started on, switch to it. When two paths are both common,
   document the primary one and mention the alternative in a tip.

2. **Write for someone who has never seen this screen.** The reader may be brand
   new to the product and to software like it, so the docs must work for **any
   skill level**. Name buttons by their visible label, say where they are ("the
   '...' button on the right of the row"), spell out every click, and don't
   assume the reader knows jargon. Short sentences, plain words, one action per
   step. Entry-level clarity is the default, not an afterthought.

3. **Commit to one Diátaxis type — you're writing a how-to.** What this skill
   produces is a **how-to guide**: a recipe that gets the reader through one real
   task, action by action. In the Diátaxis framework (tutorial / how-to /
   reference / explanation), a how-to stays a recipe — it does not teach theory or
   exhaustively catalog options. The most common way these pages rot is **blending
   types**: an explanation creeps into the steps ("here's how our permissions model
   works…"), or the page tries to document every field. Keep the steps pure; push
   the *why*, background, and concepts into a short `:::note`/`:::tip` or a linked
   **explanation** page, and push exhaustive option lists into **reference**. One
   sanity check up front: if the thing you're asked to document has **no concrete
   UI task to walk** (it's conceptual — "how X works," "why use Y"), it isn't a
   screenshot how-to at all; say so and suggest an explanation page instead of
   forcing steps and screenshots. (This is the same type-fit the companion
   `guidewright-review` skill checks for — getting it right while authoring means
   there's nothing for review to send back.)

4. **Never show a real account, ID, or org name.** These screenshots ship in
   published, customer-facing docs. A real login **email**, a raw **org/tenant
   UUID**, or a throwaway/internal **org display name** sitting in an avatar menu,
   a header, or a settings screen reads as unpolished and can leak internal or
   personal information. So **scrub the DOM to neutral placeholders right before
   every screenshot** — it is part of taking the shot, not optional cleanup. The
   placeholders and patterns are configurable per product (this skill is
   product-agnostic); see **"Scrub identifiers before every screenshot"** below and
   `references/scrubbing.md`.

## What this skill decides for you

Given a feature, a PR, or a code diff, work out **what to document and how**:

1. **Identify the flow.** Read the diff / changed files to figure out which UI
   feature is new or changed. Translate that to a user-facing click-path (the
   sequence of pages, buttons, and dialogs a user touches).
2. **New page or refresh?** Search the docs content directory for a page that
   already covers this flow.
   - **Exists →** read it. It already encodes the canonical step sequence and
     prose. Re-walk those exact steps against the current UI and refresh the
     screenshots; only touch prose where the UI genuinely changed.
   - **Doesn't exist →** author a new page in the right section, following the
     conventions below and the step structure of a sibling page.
3. **Walk + capture.** Drive the live UI, screenshotting each step with a red
   box on the click target (see "The red box").
4. **Write the page** into the docs repo so it's ready to commit/PR.

When in doubt about which flow or section, ask the user one question — don't
guess across multiple plausible features.

## The red box (the accurate part)

Chrome DevTools MCP drives clicks by `uid` from `take_snapshot`. `evaluate_script`
accepts those same `uid`s in its `args` and passes them to your function as **live
element handles**. Box the *same* element you click, and it is guaranteed to be
the right one. Full mechanism and the exact snippet to paste:
**read `references/overlay.md`.**

The short version, per step:

1. `take_snapshot` → find the `uid` of the element this step clicks.
2. `evaluate_script` with that `uid` as an arg: `scrollIntoView({block:'center'})`
   the element, then inject a fixed-position red-border overlay sized to its
   `getBoundingClientRect()`.
3. `evaluate_script` to **scrub identifiers** — the *last* thing before the shot, so
   a React re-render can't restore the real text (login email, org name, and
   UUID/tenant ids → neutral placeholders). See `references/scrubbing.md`.
4. `take_screenshot` (viewport, **not** `fullPage`) to the docs image folder.
5. `evaluate_script` again to remove the overlay before the next step (so it
   doesn't bleed into the next screenshot).
6. Then `click` the same `uid` to advance the flow.

Viewport screenshot + `scrollIntoView` + `position: fixed` + raw rect = dead-on.
Never use `fullPage` with a fixed overlay — the box misregisters on long pages.

## Scrub identifiers before every screenshot

Principle 4 in action. Published screenshots must never show a real login **email**,
a raw **org/tenant UUID**, or a throwaway/internal **org display name**. Right before
each `take_screenshot` (step 3 of the red-box loop, *after* the overlay is injected),
run a small `evaluate_script` that rewrites those in the live DOM to neutral
placeholders — e.g. email → `you@example.com`, org name → `ACME Corp`, any UUID →
masked all-zeros. Also consider real person/customer names.

- **Run it LAST, right before the shot.** A framework re-render (React, etc.) can
  restore the original text, so scrubbing early and shooting late leaks anyway.
- **It is display-only.** You are changing the pixels in this one screenshot, not
  the app's data or which account/org you're actually operating in.
- **Configure per product — never hardcode.** This skill is product-agnostic: get
  the real values to replace (the logged-in email, the org name) from the user or
  the running session, and keep the placeholders/patterns in one config block, not
  scattered literals.
- **Verify.** The scrub call reports how many nodes it changed; if a shot still
  shows a real identifier, re-scrub and re-take before moving on.

The exact, reusable snippet (text nodes + input/textarea values, email + org names +
UUID mask) and how to parameterize it live in **`references/scrubbing.md`** — read it
before your first capture.

## Output conventions (match the existing docs site)

Read a neighboring page in the target section before writing — match its style.
The conventions below assume Docusaurus; adjust for your generator. The parts that
matter regardless of stack:

- **Page file:** one page per task, e.g. `<docs-repo>/docs/<Section>/How to <Thing>.md`,
  with whatever frontmatter your site uses. A typical Docusaurus header:
  ```yaml
  ---
  title: How to <Thing>
  sidebar_position: <n>
  description: <one sentence, SEO-friendly>
  keywords:
    - <relevant>
    - <terms>
  ---
  ```
- **Screenshots:** save to your site's static image folder, one folder per page
  (e.g. `<docs-repo>/static/img/<doc_slug>/<name>.png`). Reference with the path
  your site expects and a descriptive alt that says **what is highlighted**:
  ```markdown
  ![Settings tab with the New API Key button highlighted](/img/<doc_slug>/new_key.png)
  ```
- **Steps:** `## Step N: <imperative title>`, numbered sub-instructions, screenshot
  right after the instruction it illustrates.
- **Tips/cautions:** use your generator's callouts (Docusaurus: `:::tip` / `:::note`
  / `:::caution`).
- Keep prose to the point and second-person ("you"), and follow your project's
  house style guide for everything else.

## Running the live UI safely (read before driving Chrome)

**This skill requires the Chrome DevTools MCP** — it's how you take snapshots,
inject the red-box overlay, and capture screenshots. Before you start walking,
confirm those tools are actually available (they're named
`mcp__...chrome-devtools__*` — e.g. `take_snapshot`, `evaluate_script`,
`take_screenshot`, `click`). If you don't see them, **stop and strongly recommend
the user install/enable it** before continuing (the `chrome-devtools-mcp` server)
rather than trying to fake screenshots or hand-draw boxes — the whole value here is
accurate, real screenshots, and that only works through this MCP. Don't proceed
without it.

The browser profile may also be **shared** with other agents, and a dev stack can
be resource-sensitive. Respect these:

- **Confirm with the user before starting the app/dev stack and driving the UI.**
  Start it for the walk, then tear it down; don't spin it up speculatively.
- **Don't kill or contend for the chrome-devtools-mcp browser.** Reuse the open
  page; don't relaunch the profile.
- **Don't auto-spawn a fleet** of agents that each drive Chrome — one driver at a
  time against one shared profile.
- Get login credentials and the environment URL from the user; **never read `.env`
  or other secret files** to obtain them.

## Workflow checklist

0. Confirm the **Chrome DevTools MCP** tools are available; if not, stop and
   recommend the user enable the `chrome-devtools-mcp` server.
1. Determine the flow from the PR/diff/feature; decide new-page vs refresh
   (search the docs content directory).
2. If refreshing, read the existing page for the canonical steps.
3. Confirm with the user, then ensure the app + Chrome MCP are up and logged in.
4. For each step: snapshot → find uid → highlight (overlay) → **scrub identifiers
   (last, right before the shot — see `references/scrubbing.md`)** → viewport
   screenshot to the page's image folder → remove overlay → click to advance.
5. Author/update the `.md` page with frontmatter, `## Step N` sections, and image
   refs matching the conventions above.
6. Tell the user what was written and remind them to tear down the stack.
