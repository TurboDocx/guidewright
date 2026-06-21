<div align="center">

# Guidewright

**Agent Skills for crafting and maintaining end-user product documentation — capture annotated step-by-step screenshots, then review docs for clarity.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-agentskills.io-8A2BE2)](https://agentskills.io)
[![skills.sh](https://skills.sh/b/TurboDocx/guidewright)](https://skills.sh/TurboDocx/guidewright)

</div>

---

Guidewright is a maker of guides. It bundles two Agent Skills that drive a **live** web app to produce and maintain user-facing documentation — not by reading your code, but by walking the product the way a user does.

| Skill | What it does |
| :--- | :--- |
| **`guidewright-capture`** | Drives your app's UI with Chrome DevTools MCP, captures a screenshot for each step with an **accurate red box around the exact element to click**, and authors or refreshes the how-to page. The box is rendered into the live page from the target element's own bounding rect, so it lands dead-on and scales with the screenshot — no painting rectangles onto PNGs. |
| **`guidewright-review`** | Reviews a documentation page by **walking the path it describes in the live product**, then returns prioritized, expert feedback on clarity, intuitiveness, and accuracy. The live walk catches stale screenshots, renamed buttons, missing steps, and dead ends a read-only review never sees. |

They're a pair: `capture` makes the walkthrough, `review` holds it to a standard (a rubric distilled from Diátaxis, Every Page Is Page One, minimalist instruction, NN/g reading research, and the Google + Microsoft style guides).

## Requirements

- An AI coding agent that supports [Agent Skills](https://agentskills.io) (Claude Code, etc.)
- The **Chrome DevTools MCP** server (the skills drive the browser through it)

## Install

```bash
npx skills add TurboDocx/guidewright
```

Or a single skill:

```bash
npx skills add TurboDocx/guidewright --skill guidewright-capture
npx skills add TurboDocx/guidewright --skill guidewright-review
```

## Use

- **Document a feature:** "document how to create a template" → `guidewright-capture` walks the flow and writes the annotated page.
- **Review a doc:** "review this guide for clarity" → `guidewright-review` walks the path and returns prioritized fixes.

Both are product-agnostic — point them at any app and any docs site (Docusaurus assumed by default; adapt the paths to your setup).

## Layout

```
skills/
├── guidewright-capture/   SKILL.md + references/overlay.md   (the red-box mechanism)
└── guidewright-review/    SKILL.md + references/lenses.md    (the review rubric)
```

## License

MIT
