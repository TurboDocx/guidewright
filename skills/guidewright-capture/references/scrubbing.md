# Scrub identifiers before every screenshot

Screenshots ship in published, customer-facing docs. They must never show a real
login **email**, a raw **org/tenant UUID**, or a throwaway/internal **org display
name** (and ideally no real person/customer names). This is Principle 4 of
`SKILL.md`, and it is part of *taking the shot* — not optional post-cleanup.

## Where it goes in the loop

In the red-box per-step loop, scrubbing is the step **right before**
`take_screenshot`, *after* the overlay is injected:

```
snapshot → find uid → inject overlay → SCRUB (this file) → screenshot → remove overlay → click
```

**Run it LAST.** A framework re-render (React, Vue, etc.) can repaint the original
text between an early scrub and a late shot, so scrub-then-shoot must be back to
back. Scrubbing is display-only — it edits the pixels in this one screenshot, not
the app's data or which account/org you are actually operating in.

## Configure per product — do not hardcode

This skill is product-agnostic, so the *values to replace* differ per run. Get them
from the user or the running session and keep them in one config block:

- `EMAIL` — the logged-in user's real email (from the session/user), replaced with a
  neutral placeholder like `you@example.com`.
- `ORGS` — the real org / tenant / workspace display name(s) currently on screen,
  replaced with a generic name like `ACME Corp`.
- UUIDs — any `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` id, masked to all-zeros. This is
  pattern-based, so it needs no per-product value.
- Optionally add real person/customer **names** to the `ORGS`-style replace list.

Never commit the real values into the skill, the docs, the eval fixtures, or commit
messages — leaking them there is the same bug this prevents.

## The reusable snippet

Pass this to `evaluate_script` immediately before each `take_screenshot`. It rewrites
matching text nodes and `input`/`textarea` values in place and returns a count of
changes so you can verify:

```js
() => {
  // --- per-product config: fill from the session/user, don't hardcode across runs ---
  const EMAIL = '<the-logged-in-email>', FAKE_EMAIL = 'you@example.com';
  const ORGS  = ['<org-or-tenant-display-name>'], FAKE_ORG = 'ACME Corp';
  const UUID  = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
  const MASK  = '00000000-0000-0000-0000-000000000000';

  const scrub = (s) => {
    if (typeof s !== 'string' || !s) return s;
    let v = s;
    if (EMAIL && v.includes(EMAIL)) v = v.split(EMAIL).join(FAKE_EMAIL);
    for (const o of ORGS) if (o && v.includes(o)) v = v.split(o).join(FAKE_ORG);
    v = v.replace(UUID, MASK);
    return v;
  };

  let changed = 0;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const v = scrub(n.nodeValue);
    if (v !== n.nodeValue) { n.nodeValue = v; changed++; }
  }
  document.querySelectorAll('input, textarea').forEach((i) => {
    const v = scrub(i.value);
    if (v !== i.value) { i.value = v; changed++; }
  });
  return { changed };
};
```

## Verify

- The call returns `{ changed: N }`. On views that show an identifier (avatar menu,
  org switcher, settings header, a Users list) `N` should be > 0; on a pure form view
  `N` of 0 is expected (nothing to scrub).
- After the screenshot, eyeball it: it must show the placeholders (`you@example.com`,
  `ACME Corp`, masked ids), never the real values. If a real identifier slipped
  through (e.g. inside an SVG `<text>`, a `title`/`aria-label`, or a canvas), extend
  the scrub to that surface, re-scrub, and re-take the shot.

The companion `guidewright-review` skill runs a matching pre-publish check that flags
any screenshot or page text still carrying a real email, raw UUID, or non-generic
org/customer name — so anything missed here gets caught before publish.
