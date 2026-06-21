# The red box overlay mechanism

Why this is accurate: the overlay is a real DOM element positioned from the
target's own `getBoundingClientRect()`, rendered by the browser at the same
device-pixel-ratio as the screenshot. There is no second coordinate system to
map between (which is what makes "draw a rectangle onto the PNG afterward"
approaches drift). Because Chrome DevTools MCP passes snapshot `uid`s to
`evaluate_script` as live element handles, you box the *exact* element the step
clicks.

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

- **Element inside an iframe / shadow DOM:** the uid handle still works because
  the MCP resolves it; `getBoundingClientRect()` returns viewport-relative
  coordinates, so the fixed overlay on the top document still lands correctly.

- **Highlighting a region rather than one control** (e.g. "this whole panel"):
  pass the container's uid instead. Same mechanism.

## Validate without your app's stack

The whole mechanism is testable against any page (e.g. `example.com`): snapshot,
grab a link's uid, inject the overlay, screenshot, confirm the red box hugs the
link. This needs zero app-specific infrastructure and is the cheap way to verify
the overlay before doing a full live run-through.
