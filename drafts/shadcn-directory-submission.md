# shadcn/ui Official Third-Party Registry Directory Submission Draft

> **STATUS: DRAFT ONLY — NOT SUBMITTED.**
> Prepared for Michael C. Hurley to review and submit as a PR to [`shadcn-ui/ui`](https://github.com/shadcn-ui/ui).

---

## 1. Exact Entry for `apps/v4/registry/directory.json`

Validated against [`shadcn-ui/ui`'s `apps/v4/lib/registry-directory.ts`](https://github.com/shadcn-ui/ui/blob/main/apps/v4/lib/registry-directory.ts) (`registryDirectoryEntrySchema.strict()`):

- `name`: matches `/^@[a-zA-Z0-9][a-zA-Z0-9_-]*$/` and is unique (verified not present in `directory.json`)
- `homepage`: valid URL (`https://twelveux.vercel.app`)
- `url`: valid URL containing `{name}` placeholder (`https://twelveux.vercel.app/r/{name}.json`)
- `description`: concise, accurate description of the open-source registry
- `author`: optional string (`"Michael C. Hurley"`)
- `logo`: inline SVG using `var(--foreground)` so it adapts automatically to light and dark mode

```json
  {
    "name": "@twelveux",
    "homepage": "https://twelveux.vercel.app",
    "url": "https://twelveux.vercel.app/r/{name}.json",
    "description": "WebGL liquid glass primitives (Card, Nav, Button, Dialog, Tabs, Badge, Input, Switch, Sheet, Popover, Select, Tooltip), composed starter blocks (Command Palette, Settings Shell, Form Drawer), GlassText, shared GlassStage, Max typeface, Catppuccin phi theme, and OG chrome kit for Tailwind CSS v4.",
    "author": "Michael C. Hurley",
    "logo": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='var(--foreground)' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='2.5' y='2.5' width='19' height='19' rx='6'/><circle cx='12' cy='12' r='4.5'/><path d='M7.5 6.5h2.5'/></svg>"
  }
```

---

## 2. Exact Unified Diff (`apps/v4/registry/directory.json`)

Inserted alphabetically between `@twelfth` and `@typedora-ui` on `shadcn-ui/ui` `main`:

```diff
--- a/apps/v4/registry/directory.json
+++ b/apps/v4/registry/directory.json
@@ -4055,6 +4055,14 @@
     "author": "Twelfth",
     "logo": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect x='3' y='15' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='27' y='15' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='51' y='15' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='75' y='15' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='3' y='39' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='27' y='39' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='51' y='39' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='75' y='39' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='3' y='63' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='27' y='63' width='18' height='18' rx='4' fill='var(--foreground)'/><rect x='51' y='63' width='18' height='18' rx='4' fill='var(--foreground)'/><circle cx='84' cy='72' r='9' fill='#c8a24b'/></svg>"
   },
+  {
+    "name": "@twelveux",
+    "homepage": "https://twelveux.vercel.app",
+    "url": "https://twelveux.vercel.app/r/{name}.json",
+    "description": "WebGL liquid glass primitives (Card, Nav, Button, Dialog, Tabs, Badge, Input, Switch, Sheet, Popover, Select, Tooltip), composed starter blocks (Command Palette, Settings Shell, Form Drawer), GlassText, shared GlassStage, Max typeface, Catppuccin phi theme, and OG chrome kit for Tailwind CSS v4.",
+    "author": "Michael C. Hurley",
+    "logo": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='var(--foreground)' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='2.5' y='2.5' width='19' height='19' rx='6'/><circle cx='12' cy='12' r='4.5'/><path d='M7.5 6.5h2.5'/></svg>"
+  },
   {
     "name": "@typedora-ui",
     "homepage": "https://typedora-ui.netlify.app",
```

---

## 3. Ready-to-Paste PR Title & Description

**Target repo:** `https://github.com/shadcn-ui/ui` (branch off `main`)
**PR Title:**

```text
docs(registry): add @twelveux to registry directory
```

**PR Body:**

```markdown
Adds the open-source [`@twelveux`](https://twelveux.vercel.app) registry to `apps/v4/registry/directory.json`.

### Registry details
- **Namespace:** `@twelveux`
- **Homepage:** https://twelveux.vercel.app
- **Docs:** https://twelveux.vercel.app/docs
- **Source:** https://github.com/michaelmonetized/twelveux
- **Registry Index:** https://twelveux.vercel.app/r/registry.json
- **URL template:** `https://twelveux.vercel.app/r/{name}.json`

### Included free items (19)
- `glass` (`registry:ui`) — WebGL liquid glass shader (`Glass`, `GlassText`, shared `GlassStage`)
- `glass-card` (`registry:ui`) — Composable liquid glass card primitive
- `glass-nav` (`registry:ui`) — Floating/sticky refractive pill navigation bar
- `glass-button` (`registry:ui`) — Refractive button with live SDF corner radius, ref forwarding & `asChild`
- `glass-dialog` (`registry:ui`) — Accessible Radix Dialog modal with automatic portal backdrop capture
- `glass-tabs` (`registry:ui`) — Accessible Radix Tabs with shared WebGL pill bar & optional glass panels
- `glass-badge` (`registry:ui`) — Interactive status pill & dismissible chip with zero-context `staged` mode
- `glass-input` (`registry:ui`) — Refractive `GlassInput`, `GlassTextarea`, and Radix `GlassLabel` controls with WCAG AA scrims & `aria-invalid`
- `glass-switch` (`registry:ui`) — Accessible liquid glass toggle (`role="switch"`, Space/Enter keyboard, 44px touch target, forced-colors)
- `glass-sheet` (`registry:ui`) — Accessible Radix Dialog slide-over drawer (`right`/`left`/`top`/`bottom`) with safe-area padding & 0 WebGL contexts while closed
- `glass-popover` (`registry:ui`) — Accessible anchored floating popover with viewport flip/clamping, Escape & outside-click/focus-out dismiss, and 0 WebGL contexts while closed
- `glass-select` (`registry:ui`) — Accessible select combobox & portaled listbox with Arrow/Home/End/Enter/Space/Escape + typeahead keyboard nav, `>=44px` tap targets & `staged` mode
- `glass-tooltip` (`registry:ui`) — Accessible WCAG 1.4.13 hoverable/dismissible tooltip (`role="tooltip"`, merged `aria-describedby`, hover + keyboard focus, `0.0px` CLS)
- `glass-form-drawer` (`registry:block`) — Copy-paste Form+Drawer starter block composing `glass-sheet`, `glass-input`, `glass-select`, `glass-switch`, `glass-button`, and `glass-badge`
- `glass-command-palette` (`registry:block`) — Keyboard-driven command palette starter block composing `glass-dialog`, `glass-input`, `glass-badge`, and `glass-button` with ARIA `combobox`/`listbox` nav & opt-in `Cmd/Ctrl+K` guard
- `glass-settings-shell` (`registry:block`) — Multi-section settings shell starter block composing `glass-card`, `glass-tabs`, `glass-input`, `glass-select`, `glass-switch`, `glass-button`, and `glass-badge` with pure client state
- `theme` (`registry:theme`) — Phi type/spacing scale + Catppuccin Latte & Mocha Tailwind v4 tokens
- `max` (`registry:style`) — Hosted CORS-enabled Max typeface (8 weights, roman & italic)
- `og` (`registry:block`) — 2009–2012 twelve.ux chrome & live `GlassStage` control kit showcase

### Checklist
- [x] Open source and publicly accessible (`https://github.com/michaelmonetized/twelveux`)
- [x] Flat `/r/registry.json` and `/r/{name}.json` layout with CORS (`*`) and `Cross-Origin-Resource-Policy: cross-origin`
- [x] `registry.json` conforms to `https://ui.shadcn.com/schema/registry.json` and omits `content` in `files` entries
- [x] Verified real consumer installation via `npx shadcn@latest add` + TypeScript/Next.js build
- [ ] Run `pnpm validate:registries` in `shadcn-ui/ui` fork before opening the PR
```

---

## 4. Submission Steps for Michael

1. Fork and clone `https://github.com/shadcn-ui/ui` (or update your existing fork from `upstream/main`).
2. Add the `@twelveux` JSON object from Section 1 into `apps/v4/registry/directory.json` right after `@twelfth` (per Section 2).
3. From `apps/v4` (or repo root), run:
   ```bash
   pnpm validate:registries
   ```
   Confirm `✅ directory.json is valid` and `✅ /r/registries.json payload is valid`.
4. Commit on a branch (e.g. `add-twelveux-registry`), push to your fork, and open the PR against `shadcn-ui/ui` `main` using the title and description in Section 3.
5. Once merged, users can install any item globally with zero config:
   ```bash
   npx shadcn@latest add @twelveux/glass-command-palette @twelveux/glass-settings-shell @twelveux/glass-form-drawer
   ```
