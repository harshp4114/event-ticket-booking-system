---
name: Event Ticket Booking
description: Upcoming gigs billed like a festival lineup poster on an ultramarine ground.
colors:
  ultramarine: "#1d1a6b"
  ultramarine-deep: "#15134f"
  ultramarine-line: "#3a3690"
  flame: "#ff5a36"
  sun: "#ffd23f"
  sun-deep: "#f5c211"
  alarm: "#c4291b"
  white: "#ffffff"
  lilac: "#c9c6ee"
  paper: "#f7f7fb"
  ink: "#17153f"
  muted: "#55528a"
  rule: "#dcdaf0"
typography:
  display-headliner:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "6rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  display-page:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  display-second-billing:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "4rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  display-price:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  display-bill:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "'tnum'"
  body-lead:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    fontFeature: "'tnum'"
  button:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.05em"
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "0.08em"
rounded:
  sm: "4px"
  full: "9999px"
spacing:
  gutter: "16px"
  gutter-wide: "32px"
  stack: "12px"
  field-gap: "20px"
  section: "40px"
  bill-row: "40px"
  bill-row-low: "20px"
components:
  button-sun:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ultramarine}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-sun-hover:
    backgroundColor: "{colors.sun-deep}"
  button-sun-disabled:
    backgroundColor: "{colors.ultramarine-line}"
    textColor: "{colors.lilac}"
  button-ink:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-ink-hover:
    backgroundColor: "{colors.ultramarine-deep}"
  button-ghost:
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "44px"
  button-danger:
    textColor: "{colors.alarm}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "40px"
  button-danger-hover:
    backgroundColor: "{colors.alarm}"
    textColor: "{colors.white}"
  input-paper:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  input-ultramarine:
    backgroundColor: "{colors.ultramarine-deep}"
    textColor: "{colors.white}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  select-tickets:
    backgroundColor: "{colors.ultramarine-deep}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
    padding: "0 32px 0 16px"
    height: "44px"
  status-confirmed:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ultramarine}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  status-event-cancelled:
    backgroundColor: "{colors.flame}"
    textColor: "{colors.ultramarine}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  status-cancelled:
    textColor: "{colors.lilac}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  paper-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "40px"
  nav-tab:
    textColor: "{colors.lilac}"
    typography: "{typography.label}"
  nav-tab-active:
    textColor: "{colors.white}"
---

# Design System: Event Ticket Booking

## Overview

**Creative North Star: "The Festival Lineup Bill"**

The whole app is a gig poster pasted on a deep ultramarine wall. Upcoming events are billed, not tiled: the soonest gig headlines in huge flame-orange condensed capitals, the next two take second billing, and the rest step down into tight rows, each tier sized off the one above. Everything a fan reads is set in a plain system sans with tabular numerals, so dates, prices and seats-left line up like a ticket stub; only names, titles, dates and prices get the poster face.

The ground is a single saturated colour, not a stack of greys. Rows are separated by thin ultramarine rules rather than boxes; the only lifted things are pale lilac-white paper sheets, used where the work is forms and dense admin tables, and they flip the type to dark ink. Sun yellow is the one colour that says "do this" or "this is live". The density is Operate-mode: generous display type at the top, then compact, scannable rows.

The world refuses the category's grid of same-size photo cards. There is no imagery; type size carries the hierarchy.

**Key Characteristics:**
- One saturated ultramarine ground for the whole shell; paper sheets for forms and admin tables only.
- Archivo at 62% width and weight 900, upper case, for names, titles, day numbers and prices.
- Billing tiers that step down by at least 1.3x per tier.
- Pills for things you press, near-square 4px corners for things you type into or read on.
- Tabular numerals everywhere.

## Colors

A three-hue poster palette: ultramarine ground, flame for names, sun for action, with lilac and paper as the quiet neutrals.

### Primary
- **Poster Ultramarine** (ultramarine): The ground of the whole shell, from `html` down, and the text colour of sun buttons and status chips. On paper, it becomes the accent: paper display titles, the ink button, the focus ring and the caret.
- **Night Ultramarine** (ultramarine-deep): Recessed wells on the ground: search inputs, the ticket select, the scrollbar track, and the ink button's hover.
- **Rule Ultramarine** (ultramarine-line): The 1px rules between header, bill rows and bookings; resting border of search inputs; the fill of a disabled sun button.

### Secondary
- **Billing Flame** (flame): Headliner names, page titles and empty-state headlines on the ground. It doubles as the alert colour on ultramarine: the border of on-ground notices and the "Event cancelled" chip. On paper it appears only as the underline of text links.

### Tertiary
- **Stage Sun** (sun): Primary actions (Book, Search, Add event), live and active state (active nav underline, "Filling fast", "Confirmed" chip, booking success line), the focus ring, caret and text selection on the ground, the link underline on the ground, and two billing marks: the wordmark and the headliner's price.
- **Pressed Sun** (sun-deep): Hover of sun buttons only.
- **Signal Red** (alarm): Errors and destructive actions on paper: error notices and the Delete button.

### Neutral
- **Chalk White** (white): Primary text on the ground; second-billing and bill-row names; input background on paper.
- **Pale Lilac** (lilac): Secondary text on the ground: venues, labels, inactive nav, seat lines, the cancelled chip and struck-through cancelled names. Lower-billed text steps to 80% lilac.
- **Bill Paper** (paper): The sheet colour for forms and the admin table.
- **Poster Ink** (ink): Body text and input borders on paper.
- **Faded Ink** (muted): Labels, hints, secondary columns and loading text on paper.
- **Paper Rule** (rule): Row dividers inside the admin table; disabled ink button fill.

### Named Rules
**The Sun Means Go Rule.** Sun yellow marks what a fan can press or what is live right now, plus the wordmark and the headliner's price. It never fills a panel, a heading, or decoration.

**The Two Grounds Rule.** Ultramarine is the shell; paper is a sheet laid on it for forms and dense tables. On paper, text turns to ink, the accent turns to ultramarine and the focus ring follows. No third surface colour.

**The Flame Bills Names Rule.** Flame is for display type on the ground and for alerts on the ground. It is never body text, and never a fill on paper.

## Typography

**Display Font:** Archivo variable, self-hosted (wdth 62-125, wght 100-900), with system-ui fallback
**Body Font:** System sans (system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue)

**Character:** A tall, tightly condensed poster grotesque at full weight shouts the bill; a neutral system sans does all the reading and stays out of the way.

### Hierarchy
- **Display Headliner** (900, 62% width, 3.75rem → 5.5rem → 6rem, 0.92): The soonest gig's name, in flame. One per screen.
- **Display Page** (900, 3.75rem → 4.5rem, 0.92): Page titles ("My bookings", "Manage events", "Add event"), in flame. The auth billing stack uses 5.5rem at desktop.
- **Display Second Billing** (900, 2.75rem → 3rem → 4rem, 0.92): Bill rows 1 and 2 after the headliner, in white.
- **Display Price** (900, 3rem, 0.92): The headliner's price in sun; also on-ground empty-state headlines in flame and paper sheet titles in ultramarine.
- **Title** (900, 1.875rem → 2.25rem, 0.92): Booking card event names.
- **Display Bill** (900, 1.5rem → 1.75rem, 0.92): The rest of the bill and admin table event names. Day numbers in the bill's date column use 2.25rem (second billing) or 1.5rem (the rest).
- **Body Lead** (700, 1.125rem → 1.25rem): The headliner's date and venue line.
- **Body** (400, 1rem, tabular numerals): Venue, time and price lines; 0.875rem for hints and notices.
- **Button** (800, 0.875rem, 0.05em, upper case): Every pressable action.
- **Label** (700, 0.75rem, 0.08em, upper case): Field labels, nav tabs, seat lines, status chips, date column month and weekday, table headers.

### Named Rules
**The Billing Step Rule.** Event names step down by tier, each at least 1.3x the next: headliner 6rem, second billing 4rem, the rest 1.75rem at desktop. Billing order is date order; size is never assigned by anything else.

**The Poster Face Is For The Bill Rule.** Archivo display is only for names, titles, day numbers and prices, always upper case at 62% width and weight 900 with balanced wrapping. Sentences, labels and controls stay in the system sans.

**The Ticket Stub Rule.** Numerals are tabular everywhere (set on `body`) so dates, prices and seat counts align down a list.

## Layout

A single centred column, max 72rem, with 16px side gutters on phones and 32px from 640px up. The header is one wrapping row: wordmark, nav, account; below 640px the nav drops to its own full-width, horizontally scrolling line.

The events page is a stack, not a grid: filter bar, headliner block (56px vertical padding at 640px up), then an ordered list of bill rows. Bill rows are a two-column grid (4.5rem date column, content) on phones that becomes three columns (6rem date, content, book panel) from 768px, with the book panel spanning full width underneath on phones. Second-billing rows take 40px vertical padding at 768px up; the rest take 20px. Every row is closed by a 1px ultramarine rule.

The filter bar is a five-column row at 1024px (name 2fr, venue 1.5fr, from, to, actions). On phones, venue and dates fold behind a ghost toggle so gigs stay in the first viewport.

Paper sheets: the admin table spans the column; forms cap at 42rem; auth pairs the billing stack and the sheet in a 1.1fr / 1fr grid from 1024px, stacking on phones. Admin table rows become a five-column grid (7rem, 1fr, 6rem, 8rem, 24rem actions) at 1024px and stack below it with inline column labels.

Spacing follows the 4px Tailwind scale; page titles sit 40px below the header, field stacks are 20px apart, row internals 12-16px.

## Elevation & Depth

The ground is flat. Depth on ultramarine comes from tone only: deeper wells (ultramarine-deep) for inputs and lighter rules (ultramarine-line) between rows. Paper sheets are the only lifted surface, with one long, soft drop shadow that reads as a sheet pasted slightly off the wall.

### Shadow Vocabulary
- **Paper Lift** (`box-shadow: 0 24px 60px -20px rgb(0 0 0 / 0.5)`): Every paper sheet (auth form, event form, admin table). Nowhere else.

### Named Rules
**The Paper Lift Rule.** Only paper sheets cast a shadow, and always the same one. Nothing on the ultramarine ground is lifted; rows, headliner and bookings are separated by rules.

## Shapes

Two corner values, split by role. Anything pressed is a full pill (9999px): buttons, the ticket select, status chips, link-buttons. Anything typed into or read on is near-square (4px): inputs, paper sheets, notices. Borders are 2px when they define a control (inputs, ghost and danger buttons, notices, the cancelled chip) and 1px when they divide content (row rules). The active nav tab is marked by a 3px sun underline, not a pill or fill.

## Components

### Buttons
Loud, upper-case, pill-shaped, all one height.
- **Shape:** Full pill (9999px), 44px tall, 24px horizontal padding; 40px tall with 16px padding inside dense admin rows.
- **Sun (primary):** Sun fill, ultramarine text. The default look and the only primary on the ground (Book, Search, Add event).
- **Ink:** Ultramarine fill, white text. The primary on paper (Log in, Create account, Save changes, Add seats).
- **Ghost:** 2px border in the current text colour, transparent fill, 10% white wash on hover. Secondary actions on the ground (Cancel booking, Clear, filter toggle).
- **Danger:** 2px alarm border and alarm text, filling alarm with white text on hover. Delete on paper only.
- **Hover / Focus:** 150ms colour transition. Sun deepens to sun-deep, ink to ultramarine-deep. Focus is a 3px sun outline at 2px offset on the ground, ultramarine on paper.
- **Disabled:** Sun turns ultramarine-line with lilac text and carries its reason as the label ("Sold out", "Started"); ink turns rule with faded-ink text; ghost and danger drop to 50% opacity.

### Chips
- **Style:** Label type in a pill, 4px × 12px padding, beside a booking's name.
- **State:** Confirmed is a sun fill with ultramarine text; Event cancelled is a flame fill with ultramarine text; Cancelled is a 2px 60% lilac outline with lilac text, and the event name is struck through in lilac.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** Paper, text in ink.
- **Shadow Strategy:** Paper Lift (see Elevation & Depth).
- **Border:** None on the sheet; admin rows divided by 1px paper-rule lines under a 2px ink header rule.
- **Internal Padding:** 24px on phones, 40px from 640px; the admin table uses 16-24px sides.

Bookings on the ground are not cards: they are list rows closed by a 1px ultramarine rule.

### Inputs / Fields
- **On paper:** White fill, 2px ink border at 80%, 4px corners, 44px tall, 12px padding, ink text, faded-ink placeholder. Label sits above in Label type, faded ink; hints below at 0.875rem. Focus shifts the border to ultramarine plus the ultramarine focus ring.
- **On the ground (search):** Night-ultramarine fill, 2px ultramarine-line border, white text, lilac placeholder; border lightens to 60% lilac on hover and turns sun on focus. Labels in lilac.
- **Ticket select:** Night-ultramarine pill, 2px 60% lilac border (full lilac on hover), bold white numerals, beside the Book button.

### Notices
Inline, 2px bordered, 4px corners, 0.875rem semibold. On paper: error is alarm border, 10% alarm wash, alarm text; success is ultramarine border, 10% wash, ultramarine text. On the ground: flame border, 15% flame wash, white text.

### Navigation
Label-type tabs in lilac, white on hover; the active tab is white with a 3px sun underline. The wordmark is display type at 1.5rem in sun. Log out is a white label with a 2px sun underline that turns sun on hover.

### Billing Stack (signature)
The events list itself: a headliner block (flame display name, bold date and venue line, sun display price, seat line, ticket select and Book) followed by an ordered list of bill rows (date column with a white display day number over month and weekday labels, name sized by tier, venue · time · price line, seat line, book panel). The seat line is a Label in lilac, turning sun when filling fast. The auth screen repeats the stack decoratively (flame, white, lilac lines stepping down) beside its paper sheet.

## Do's and Don'ts

### Do:
- **Do** size event names strictly by billing tier: 6rem headliner, 4rem second billing, 1.75rem for the rest at desktop.
- **Do** keep sun yellow for presses and live state; use the ink button as the primary on paper.
- **Do** put forms and dense tables on a paper sheet with the Paper Lift shadow and 4px corners; leave everything else on the ultramarine ground.
- **Do** separate rows on the ground with 1px ultramarine-line rules, not boxes.
- **Do** set every number with tabular figures and state seats left as "N of M left".
- **Do** let a disabled Book button carry its reason ("Sold out", "Started") instead of adding a separate message.

### Don't:
- **Don't** lay events out as a grid of same-size photo cards; the bill is a stack sized by date.
- **Don't** use Archivo display for sentences, labels or controls.
- **Don't** fill panels, headings or backgrounds with sun yellow.
- **Don't** add shadows to anything on the ultramarine ground.
- **Don't** introduce a third corner radius; pills to press, 4px to type into or read on.
- **Don't** use flame as body text or as a fill on paper.
