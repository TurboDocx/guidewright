# The red box overlay mechanism

Why this is accurate: the overlay is a real DOM element positioned from the
target's own `getBoundingClientRect()`, rendered by the browser at the same
device-pixel-ratio as the screenshot. There is no second coordinate system to
map between (which is what makes "draw a rectangle onto the PNG afterward"
approaches drift). Both the Chrome DevTools MCP and the Playwright MCP pass the snapshot element into
your `evaluate` call as a live handle, so you box the *exact* element the step
clicks — the mechanism is the same on either driver.

## Two drivers, one mechanism

The snippets below are written with Chrome DevTools tool names; the identical flow
runs on Playwright MCP by swapping the tool and how you pass the element handle:

| Step | Chrome DevTools MCP | Playwright MCP |
|------|---------------------|----------------|
| Snapshot for the click target | `take_snapshot` → element `uid` | `browser_snapshot` → element `ref` |
| Run the overlay/scrub function against that element | `evaluate_script`, pass the `uid` in `args: ["<uid>"]`; it arrives as the function's argument | `browser_evaluate`, pass the `ref` as `target`; it arrives as the `(element) => {…}` argument |
| Viewport screenshot (overlay included) | `take_screenshot`, no `uid`, no `fullPage` | `browser_take_screenshot`, no `target`, **`type: "png"`, `scale: "css"`, `fullPage: false`** |
| Advance the flow | `click` the `uid` | `browser_click` the `ref` |

The overlay function itself (the `(el) => {…}` below) is byte-for-byte the same on
both — it only ever sees a live DOM element. Playwright specifics to respect:

- **Box by DOM injection, never by coordinates.** The failure mode that makes
  Playwright red boxes "never land right" is placing the box from *coordinates* —
  reading a bounding box (e.g. `browser_snapshot` with `boxes: true`, or a
  highlight/annotate helper) and painting a rectangle at those numbers. Viewport
  coordinates go stale the moment the page scrolls, so the box drifts off the target.
  Injecting the overlay through `browser_evaluate` sidesteps coordinates entirely: the
  box is a DOM element positioned from the element's *own* live rect, exactly as with
  Chrome DevTools' `evaluate_script`. This is the whole reason the method is accurate.
- **Screenshot the page, not the element.** Take the viewport shot with **no
  `target`** — a `browser_take_screenshot` with a `target` clips to that element and
  drops the sibling overlay div (you'd get the button and no box).
- **`browser_take_screenshot` requires `type` and `scale`** (`type: "png"`,
  `scale: "css"`) and must have **`fullPage: false`** — exactly like Chrome DevTools,
  a fixed overlay misregisters on a full-page capture. The box is a real DOM element
  rasterized *with* the page, so screenshot scale doesn't move it — `scale: "device"`
  is equally dead-on (verified); `css` just gives a smaller, device-independent image.
- **`browser_evaluate` takes a single `target`**, not a list (Chrome DevTools'
  `args` can carry several `uid`s). To highlight more than one element in a shot,
  make one `browser_evaluate` call per element (each appends its own box), or pass a
  container `ref`/selector and box the region — see the multi-element gotcha below.

This equivalence isn't assumed. It was **verified live end-to-end through the
Playwright MCP** — `browser_navigate` → `browser_snapshot` (element `ref`) →
`browser_evaluate` (the `ref` as `target`, injecting this overlay) →
`browser_take_screenshot` (`type: "png"`, `scale: "css"`) — and the red box landed
exactly on the target. It was also stress-checked through the MCP's underlying
`locator.evaluate` + `page.screenshot` calls against a *scrolled* target on a long
page with a sticky header: **0px off** the element (not the header) at
device-pixel-ratio 1 and 2 and at both `css` and `device` scale.

## Per-step sequence

1. **Snapshot** to get the click target's uid:
   `take_snapshot` → locate the element this step instructs the user to click,
   note its `uid`.

2. **Inject the overlay.** Call `evaluate_script` with `args: ["<uid>"]` and this
   function. It scrolls the target into the center of the viewport, then draws a
   red box around it (with a slight padding so the border sits *outside* the
   element, not over it):

   ```js
   (el) => {
     el.scrollIntoView({ block: 'center', inline: 'center' });
     const r = el.getBoundingClientRect();
     const pad = 4;
     const box = document.createElement('div');
     box.id = '__td_doc_highlight__';
     Object.assign(box.style, {
       position: 'fixed',
       left:   (r.left   - pad) + 'px',
       top:    (r.top    - pad) + 'px',
       width:  (r.width  + pad * 2) + 'px',
       height: (r.height + pad * 2) + 'px',
       border: '3px solid #FF0000',
       borderRadius: '6px',
       boxSizing: 'border-box',
       zIndex: '2147483647',
       pointerEvents: 'none',
       boxShadow: '0 0 0 2px rgba(255,0,0,0.25)'
     });
     document.body.appendChild(box);
     return { left: r.left, top: r.top, width: r.width, height: r.height };
   }
   ```

   The returned rect is a sanity check — if width/height is 0 or the element is
   off-screen, the snapshot uid is stale; re-snapshot and retry.

3. **Screenshot the viewport** (not full page):
   `take_screenshot` with `filePath: "Docs/static/img/<slug>/<name>.png"`,
   `format: "png"`, and **no `fullPage`** and **no `uid`** (a page/viewport shot,
   so the overlay is included).

4. **Remove the overlay** before doing anything else, so it doesn't appear in the
   next step's screenshot:

   ```js
   () => { document.getElementById('__td_doc_highlight__')?.remove(); }
   ```

5. **Advance the flow:** `click` the same `uid` (or fill/type as the step needs),
   then move to the next step.

## Gotchas

- **`fullPage: true` + `position: fixed` = misregistered box.** Full-page capture
  composites beyond the viewport and fixed elements don't track. Always use the
  viewport screenshot with `scrollIntoView` first. If you genuinely need the whole
  page in frame, switch the overlay to `position: absolute` and use
  `r.top + window.scrollY` / `r.left + window.scrollX` — but viewport shots are
  what a user actually sees, so prefer them.

- **Highlighting multiple elements in one shot:** give each box a unique id
  (`__td_doc_highlight_1__`, etc.) and remove them all afterward, or clear by class.
  On Chrome DevTools you can pass several `uid`s in one `evaluate_script` `args`; on
  Playwright, `browser_evaluate` takes one `target`, so call it once per element (the
  boxes accumulate) before the single screenshot.

- **Element inside an iframe / shadow DOM:** the uid handle still works because
  the MCP resolves it; `getBoundingClientRect()` returns viewport-relative
  coordinates, so the fixed overlay on the top document still lands correctly.

- **Highlighting a region rather than one control** (e.g. "this whole panel"):
  pass the container's uid instead. Same mechanism.

## Validate without your app's stack

The whole mechanism is testable against any page (e.g. `example.com`): snapshot,
grab a link's uid/ref, inject the overlay, screenshot, confirm the red box hugs the
link. This needs zero app-specific infrastructure and is the cheap way to verify
the overlay before doing a full live run-through — and the cheap way to confirm a
new driver behaves the same.

On **Chrome DevTools MCP**: `take_snapshot`, note the link's `uid`, `evaluate_script`
the overlay function with that `uid`, `take_screenshot`, eyeball the box.

On **Playwright MCP**: `browser_navigate` to the page, `browser_snapshot`, note the
link's `ref`, `browser_evaluate` the same overlay function with that `ref` as
`target`, `browser_take_screenshot` (`type: "png"`, `scale: "css"`, `fullPage: false`),
eyeball the box. This is the cheap check to run against any new page or driver before
a full walk — and the check (run live through the Playwright MCP) that showed the
Playwright path lands identically to Chrome DevTools.
