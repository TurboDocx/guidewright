[![TurboDocx](https://raw.githubusercontent.com/TurboDocx/SDK/main/banner.png)](https://www.turbodocx.com)

<div align="center">

# Guidewright

**Agent Skills for end-user product docs — capture annotated step-by-step screenshots, then review docs for clarity**

[![GitHub Stars](https://img.shields.io/github/stars/TurboDocx/guidewright?style=social)](https://github.com/TurboDocx/guidewright)
[![Discord](https://img.shields.io/badge/Discord-Join%20Us-7289DA?logo=discord&logoColor=white)](https://discord.gg/NYKwz4BcpX)
[![X](https://img.shields.io/badge/X-@TurboDocx-000?logo=x&logoColor=white)](https://twitter.com/TurboDocx)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-agentskills.io-8A2BE2)](https://agentskills.io)
[![skills.sh](https://skills.sh/b/TurboDocx/guidewright)](https://skills.sh/TurboDocx/guidewright)

[Documentation](https://docs.turbodocx.com/docs) • [Discord](https://discord.gg/NYKwz4BcpX) • [Blog](https://www.turbodocx.com/blog)

</div>

---

Guidewright is a maker of guides. An [Agent Skills](https://agentskills.io) plugin with two skills that drive a **live** web app to produce and maintain user-facing documentation — not by reading your code, but by walking the product the way a user does:

- **`/guidewright-capture`** — Drives your app's UI with Chrome DevTools or Playwright MCP, captures a screenshot for each step with an **accurate red box around the exact element to click**, and authors or refreshes the how-to page.
- **`/guidewright-review`** — Reviews a documentation page by **walking the path it describes in the live product**, then returns prioritized, expert feedback on clarity, intuitiveness, and accuracy.

Works with any tool that supports the Agent Skills standard: Claude Code, GitHub Copilot, Cursor, OpenCode, OpenAI Codex CLI, Gemini CLI, and others.

---

## The Two Skills

| Skill | What it does |
| :--- | :--- |
| **`guidewright-capture`** | Drives the UI via Chrome DevTools or Playwright MCP and screenshots each step with a red box rendered **into the live page** from the target element's own bounding rect — so it lands dead-on and scales with the screenshot, no painting rectangles onto PNGs. Authors/refreshes the how-to. Red-box mechanism: [`references/overlay.md`](skills/guidewright-capture/references/overlay.md). |
| **`guidewright-review`** | Walks the documented path in the live product and returns a prioritized review (Blocker / Major / Minor) with paste-ready fixes. The live walk catches stale screenshots, renamed buttons, missing steps, and dead ends a read-only review never sees. Rubric: [`references/lenses.md`](skills/guidewright-review/references/lenses.md). |

They're a pair: `capture` makes the walkthrough, `review` holds it to a standard — a rubric distilled from Diátaxis, Every Page Is Page One, minimalist instruction, NN/g reading research, and the Google + Microsoft style guides. Both are **product-agnostic**: point them at any app and any docs site (Docusaurus assumed by default; adapt the paths to your setup).

## Requirements

- An AI coding agent that supports [Agent Skills](https://agentskills.io) (Claude Code, etc.)
- A browser-driving MCP — **Chrome DevTools MCP** or **Playwright MCP**; the skills drive the browser through either one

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

## Layout

```
skills/
├── guidewright-capture/   SKILL.md + references/overlay.md   (the red-box mechanism)
└── guidewright-review/    SKILL.md + references/lenses.md    (the review rubric)
```

## License

MIT
