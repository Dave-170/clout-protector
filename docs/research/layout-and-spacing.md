# Layout and spacing guidance

Research notes for reviewing spacing in the app (React 19, Tailwind CSS 4, dark theme) and the scroll-driven landing page, on phones (375 to 430 px wide) and desktops (1280 px and wider). Sources were fetched on 2026-12-04. Material Design 3 and Apple HIG pages render with JavaScript; they were read in a browser (Material) or through Apple's documentation JSON (HIG).

Units: Material "dp" and Apple "pt" both map to one CSS px at default zoom on the web, so they are treated as CSS px below.

## 1. Spacing scales

- Material 3 measures spacing "on an 8dp scale, where space100 = 8dp" ([M3 Spacing overview](https://m3.material.io/styles/spacing/overview)). Its token list is 0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 36, 40, 48, 56, 64, 72 dp; values like 2, 4, 6 and 10 are "nested units" used inside components ([M3 Spacing tokens](https://m3.material.io/styles/spacing/tokens)).
- Material splits spacing into padding (inside an element), gaps (between elements) and margins (outside), and says to prefer padding and gaps on the parent over margins on children ([M3 Spacing overview](https://m3.material.io/styles/spacing/overview)).
- Why a constrained scale: Tailwind says that with inline styles "every value is a magic number", while utilities pick from a predefined design system, which makes consistent UIs easier ([Tailwind, Styling with utility classes](https://tailwindcss.com/docs/styling-with-utility-classes)). Apple: inconsistently spaced content "no longer looks like a grid" and is harder to scan ([HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)).
- Tailwind 4: `--spacing: 0.25rem` (4 px) is the default ([Tailwind theme](https://tailwindcss.com/docs/theme)); `p-<n>` resolves to `calc(var(--spacing) * <n>)` ([Tailwind padding](https://tailwindcss.com/docs/padding)). So `p-2` = 8 px, `p-4` = 16 px, `p-6` = 24 px. Arbitrary values (`p-[13px]`) are meant for one-off exceptions ([Tailwind, Styling with utility classes](https://tailwindcss.com/docs/styling-with-utility-classes)).
- Apple HIG: no numeric base grid (4 pt or 8 pt) found in the Layout page. **Unconfirmed** for Apple.

Practical rule: on an 8 px rhythm, even Tailwind steps (2, 4, 6, 8, 10, 12, 16...) are on-grid; odd steps (1, 3, 5) are the 4 px nested units and fit small internal gaps.

## 2. Proximity and grouping

- NN/g: "Items close together are likely to be perceived as part of the same group"; whitespace separates groups ([NN/g, Proximity Principle in Visual Design](https://www.nngroup.com/articles/gestalt-proximity/), Aurora Harley, 2020).
- NN/g on headings: section text "is usually placed closer to the heading" than the preceding section's text; top-aligned form labels need only minimal space to their field ([same article](https://www.nngroup.com/articles/gestalt-proximity/)).
- Material: use close proximity and open space for implicit grouping; place buttons near the content they affect; keep spacing between similar elements consistent ([M3 Grids and spacing: Spacing](https://m3.material.io/foundations/layout/grids-spacing/spacing)).
- Apple: group related items using "negative space, container shapes, or separator lines" ([HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)).

Practical rule: gap inside a group < gap between groups, at every level (label to field < field to field < form section to form section).

## 3. Line length and line height

- Butterick: average line length 45 to 90 characters including spaces, or two to three alphabets ([Practical Typography, Line length](https://practicaltypography.com/line-length.html)).
- WCAG 1.4.8 Visual Presentation (AAA): width "no more than 80 characters or glyphs" (40 for CJK); line spacing at least 1.5 within paragraphs; paragraph spacing at least 1.5 times the line spacing ([Understanding 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)).
- Material: "keep text between 40–60 characters per line" by adjusting margins and type across breakpoints ([M3 Breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview)).
- Butterick: line spacing "between 120% and 145% of the point size" ([Practical Typography, Line spacing](https://practicaltypography.com/line-spacing.html)).
- WCAG 1.4.12 Text Spacing (AA) is not an authoring minimum. Content must not break when a user sets line height to 1.5, paragraph spacing to 2x, letter spacing to 0.12x and word spacing to 0.16x the font size ([Understanding 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)). Review implication: avoid fixed heights on text containers.

## 4. Touch and click targets

- WCAG 2.5.8 (AA): targets at least 24 by 24 CSS px. Spacing exception: smaller targets pass if a 24 px diameter circle centred on each target does not intersect another target or another target's circle. Other exceptions: equivalent control, inline in a sentence, user-agent controls, essential ([Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).
- WCAG 2.5.5 (AAA): at least 44 by 44 CSS px, with similar exceptions ([Understanding 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)).
- Apple: iOS/iPadOS default control size 44x44 pt, minimum 28x28 pt; about 12 pt padding around bezeled elements and about 24 pt around non-bezeled elements' visible edges ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)).
- Material: touch targets at least 48 x 48 dp (about 9 mm); pointer targets at least 44 x 44 dp; targets separated by 8 dp or more ([M3 Accessibility: structure](https://m3.material.io/foundations/designing/structure)). An icon may be 24 dp while its padding makes the full 48 dp target (same page).

## 5. Containers, margins and gutters

Material breakpoints (formerly window size classes) ([M3 Breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview)):

| Breakpoint  | Width        | Margin | Pane spacer  | Source                                                                           |
| ----------- | ------------ | ------ | ------------ | -------------------------------------------------------------------------------- |
| Compact     | < 600        | 16     | n/a (1 pane) | [compact](https://m3.material.io/foundations/layout/breakpoints/compact)         |
| Medium      | 600 to 839   | 24     | 24           | [medium](https://m3.material.io/foundations/layout/breakpoints/medium)           |
| Expanded    | 840 to 1199  | 24     | 24           | [expanded](https://m3.material.io/foundations/layout/breakpoints/expanded)       |
| Large       | 1200 to 1599 | 24     | 24           | [large](https://m3.material.io/foundations/layout/breakpoints/large-extra-large) |
| Extra-large | 1600+        | 24     | 24           | [large](https://m3.material.io/foundations/layout/breakpoints/large-extra-large) |

Phones at 375 to 430 px are "compact"; a 1280 px desktop is "large". Fixed side panes: 360 dp (expanded), 412 dp (large and up). Material recommends one pane for compact and medium.

- Apple: respect system safe areas, margins and layout guides; the system provides guides for standard margins and for limiting text width ([HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)). The HIG Layout page gives no numeric iOS margin. **Unconfirmed**: the commonly cited 16/20 pt iOS margins were not found there.
- Tailwind breakpoints: sm 640, md 768, lg 1024, xl 1280, 2xl 1536; mobile first, so `sm:` means "640 px and up" ([Tailwind responsive design](https://tailwindcss.com/docs/responsive-design)).
- Tailwind `container` sets `width: 100%` and a `max-width` equal to each breakpoint. It "does not center itself automatically" and has no padding; add `mx-auto px-*` ([Tailwind max-width](https://tailwindcss.com/docs/max-width)).
- Max widths: Tailwind `max-w-*` runs from `3xs` 16rem (256 px) to `7xl` 80rem (1280 px); `max-w-3xl` is 768 px, `max-w-6xl` 1152 px ([Tailwind max-width](https://tailwindcss.com/docs/max-width)). **Unconfirmed**: a `max-w-prose` (65ch) utility was not listed on the v4 page.

## 6. Card and list padding

- Material cards: 16 dp left/right padding, at most 8 dp between cards, 12 dp corner radius ([M3 Cards specs](https://m3.material.io/components/cards/specs)).
- Material lists (baseline): 16 dp leading padding, 16 dp gap before trailing element, 24 dp trailing padding, 48 dp targets, 0 dp padding around dividers; items 88 dp or taller top-align their content ([M3 Lists specs](https://m3.material.io/components/lists/specs)). **Unconfirmed**: the 56/72/88 dp heights for one-, two- and three-line items appear only in spec images, not page text.

## 7. Section spacing and headings

- No primary source found that gives numeric section padding for landing pages. **Unconfirmed**; treat any figure as a house convention.
- Material: "Desktop layouts can use more generous spacing than mobile layouts"; give the most important content "generous spacing"; negative space creates emphasis ([M3 Spacing](https://m3.material.io/foundations/layout/grids-spacing/spacing)).
- Headings: Butterick calls space above and below the best way to emphasise a heading ([Practical Typography, Headings](https://practicaltypography.com/headings.html)) but does not say above should exceed below. The "more above than below" rule follows from NN/g's proximity guidance in section 2.

## 8. Density

- Material: higher density suits scanning and comparing lots of data (tables, dashboards, long forms); lower density suits a focused message, fewer items, or easier navigation ([M3 Density](https://m3.material.io/foundations/layout/grids-spacing/density)).
- Density steps usually reduce top and bottom padding or height by 4 dp per step. Do not make dense layouts the default; let people opt in; do not densify menus, snackbars or dialogs; keep targets at 48x48 ([same page](https://m3.material.io/foundations/layout/grids-spacing/density)).
- Density "shouldn't automatically change across breakpoints" unless the person changes it (same page).

## 9. Safe areas on phones

- `env(safe-area-inset-top|right|bottom|left)` give the inset distances; they are 0 on a rectangular viewport. `env()` takes a fallback second argument ([MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env)).
- `viewport-fit=cover` fills the display; MDN "highly recommended" using the inset variables with it ([MDN viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport)). With the default `auto`, WebKit insets content for you ([WebKit, Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)).
- Combine with base padding: `padding-left: max(12px, env(safe-area-inset-left))` ([WebKit](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)). Sticky footers: `padding-bottom: calc(1em + env(safe-area-inset-bottom))` ([MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env)).

## Checklist for reviewing a page

1. Spacing values come from the 4 px Tailwind scale; flag arbitrary `[..px]` spacing ([Tailwind](https://tailwindcss.com/docs/styling-with-utility-classes)). Layout-level gaps are multiples of 8 px ([M3 tokens](https://m3.material.io/styles/spacing/tokens)).
2. Within-group gap is smaller than between-group gap at every level ([NN/g](https://www.nngroup.com/articles/gestalt-proximity/)).
3. Headings sit closer to the content below than to the content above ([NN/g](https://www.nngroup.com/articles/gestalt-proximity/)).
4. Body text measures 45 to 90 characters per line, never over 80 for AAA; Material aims for 40 to 60 ([Butterick](https://practicaltypography.com/line-length.html), [WCAG 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html), [M3](https://m3.material.io/foundations/layout/breakpoints/overview)). Check at 1280 px.
5. Body line height 1.2 to 1.45 (Butterick), 1.5 or more for AAA ([Butterick](https://practicaltypography.com/line-spacing.html), [WCAG 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)).
6. With line height 1.5x, paragraph spacing 2x, letter spacing 0.12x and word spacing 0.16x applied, no text clips or overlaps ([WCAG 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)).
7. Every interactive target is at least 24x24 CSS px, or passes the 24 px circle spacing test ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).
8. Primary touch targets on phones are at least 44x44 (Apple, WCAG AAA), ideally 48x48 (Material) ([HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility), [WCAG 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), [M3](https://m3.material.io/foundations/designing/structure)).
9. Adjacent targets are at least 8 px apart ([M3](https://m3.material.io/foundations/designing/structure)).
10. Phone side margins at 375 to 430 px are at least 16 px (`px-4`) ([M3 compact](https://m3.material.io/foundations/layout/breakpoints/compact)).
11. From 600 px up, side margins and column gaps are at least 24 px (`px-6`, `gap-6`) ([M3 medium](https://m3.material.io/foundations/layout/breakpoints/medium)).
12. Every `container` also has `mx-auto` and horizontal padding ([Tailwind](https://tailwindcss.com/docs/max-width)).
13. Desktop content is capped by a max width (for example `max-w-6xl` 1152 px or `max-w-7xl` 1280 px), and text blocks inside it still meet check 4 ([Tailwind](https://tailwindcss.com/docs/max-width)).
14. Cards have at least 16 px horizontal padding ([M3 cards](https://m3.material.io/components/cards/specs)).
15. List rows have 16 px leading padding and at least 48 px tappable height ([M3 lists](https://m3.material.io/components/lists/specs)).
16. Phones show one pane or column; multi-pane layouts start at 840 px or wider ([M3 breakpoints](https://m3.material.io/foundations/layout/breakpoints/overview)).
17. Dense layouts are opt-in and never shrink targets below 48x48 ([M3 density](https://m3.material.io/foundations/layout/grids-spacing/density)).
18. If the viewport meta uses `viewport-fit=cover`, fixed headers, sticky footers and full-bleed sections pad with `max(<base>, env(safe-area-inset-*))` ([WebKit](https://webkit.org/blog/7929/designing-websites-for-iphone-x/), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/env)).
19. Landing-page sections use the same vertical spacing throughout, with larger values on desktop than on phones ([M3 spacing](https://m3.material.io/foundations/layout/grids-spacing/spacing)). Exact section padding is a house choice (unconfirmed by any primary source).
