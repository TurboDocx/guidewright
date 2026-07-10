# Review lenses (the expert standard)

Score the doc against each lens. These distill the people worth channeling:
Daniele Procida (Diátaxis), Mark Baker (Every Page Is Page One), John Carroll
(minimalist instruction), the Nielsen Norman Group (reading/scanning behavior),
and the Google and Microsoft developer style guides. You don't need to cite them;
you need to apply them.

## 1. Type fit (Diátaxis)
Diátaxis (Daniele Procida, https://diataxis.fr) says every technical doc serves one
of four needs, split along two axes: **practical ↔ theoretical** (doing vs. knowing)
and **study ↔ work** (acquiring a skill vs. applying it). That gives four types:

|              | Serving study (learning) | Serving work (a task) |
|--------------|--------------------------|------------------------|
| **Practical** (doing)     | **Tutorial** — learning by doing; hand-held; builds confidence; outcome guaranteed | **How-to guide** — a recipe for one real task; assumes some competence |
| **Theoretical** (knowing) | **Explanation** — background and "why"; discursive | **Reference** — dry, complete, accurate lookup; structured like the thing it describes |

Why four and not one big page: a reader is in **one mode at a time**. Someone trying
to *get a task done* (how-to) does not want theory in the way; someone trying to
*understand* (explanation) does not want numbered click steps. Serving two needs on
one page serves neither.

The most common failure is therefore **mixing types**: a how-to that detours into
explanation, a tutorial that turns into reference, reference that tries to teach.
Name the type the page is trying to be, judge whether it commits, and flag where it
blends. A "How to X" page should be a clean recipe; push the "why" into a short note
or a linked explanation page, not into the steps.

## 2. Task orientation
Is the page organized around what the **reader wants to do**, or around how the
**software is built**? Titles and steps should be tasks and outcomes ("Filter a
table"), not feature tours ("The Filter Panel"). Every step should move the reader
toward their goal. Cut steps that exist only to show off the product.

## 3. Standalone & findable (Every Page Is Page One)
Readers arrive mid-site from search, not from page 1. Each page must: state what it
is and who it's for up front, link its prerequisites instead of assuming them, and
link out to related next steps. Judge whether someone landing cold could succeed.

## 4. Minimalism (get them doing, fast)
Cut throat-clearing intros, restated UI labels, and obvious narration. Start near
the action. Support error recovery ("if you don't see X, check Y") over exhaustive
prevention. Less text that's read beats more text that's skipped.

## 5. Progressive disclosure
Core path first; edge cases, options, and caveats in tips/notes/expandables after.
The 80% reader should sail through without wading past the 20% details. Flag walls
of caveats placed before the first action.

## 6. Scannability (how people actually read)
People scan in an F-pattern; they don't read prose. Demand: descriptive headings
that survive being read alone, short paragraphs, numbered steps for sequences,
bold on the actual click targets, one action per step. Flag long paragraphs that
hide a step inside them.

## 7. Plain language
Second person ("you"), active voice, present tense, short sentences. Define or
avoid jargon. Consistent terminology — the same UI element called the same thing
every time (don't alternate "kebab menu" / "three dots" / "options"). Match the
product's actual button labels exactly.

## 8. Screens & visuals
Screenshots should show the **current** UI, be cropped to the relevant area, and
clearly mark the click target. Alt text must describe what's shown and what's
highlighted (also an accessibility requirement). Flag stale, full-desktop, or
unannotated screenshots, and missing/empty alt text.

**No leaked identifiers.** A screenshot (or its alt text) or the page text must
never expose a real login **email**, a raw org/tenant **UUID**, or a
throwaway/internal **org/customer name** — these should be scrubbed to neutral
placeholders (`you@example.com`, `ACME Corp`, masked ids) before publish. A leaked
identifier is a **Blocker/Major** (unprofessional + leaks internal/personal info),
and it's checkable read-only, so flag it whether or not you walked the live UI.

## 9. Accuracy & live drift (the part read-only reviews miss)
The highest-severity findings come from walking the path: a step whose button was
renamed or moved, a missing step where the UI now asks for something, an
unstated precondition (a connected integration, an entitlement, a setting), a dead
end, or a path that simply isn't how a real user reaches the feature anymore.
A beautiful doc that doesn't match the product is a Blocker, not a polish item.

## 10. Accessibility basics
Logical heading hierarchy (no skipped levels), meaningful link text (not "click
here"), alt text on every image, and instructions that don't rely on color or
spatial position alone.

---

## How to weight findings
Reader-blocking accuracy/drift and type-fit problems outrank scannability and
wording. A reader would rather have an ugly doc that works than a polished one that
strands them. Rank every finding by **what it does to the reader**, and keep the
report short enough that the important things don't drown.
