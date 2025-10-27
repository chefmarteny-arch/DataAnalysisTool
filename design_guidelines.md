# GraceNetOS™ Design Guidelines (Compacted)

## Design Approach
Hybrid dashboard combining custom real-time operations interface with Material Design foundation. Optimized for restaurant management, hardware integration (CubitTek scales), and multi-module coordination.

**References:** Linear (layouts), Stripe (data presentation), Notion (modularity), Material Design (components)

**Core Principles:**
- Information density with clarity
- Modular architecture per business unit
- Real-time data prominence
- Faith-forward branding preservation

---

## Typography

**Font Stack:**
- Primary: 'Inter', 'Roboto', system-ui, sans-serif
- Monospace (metrics): 'JetBrains Mono', 'Fira Code', monospace
- Display (branding): 'Space Grotesk', 'Orbitron', sans-serif

**Scale:**
- Dashboard title: 2.5rem, bold, display font
- Module headers: 1.25rem, bold
- Primary metrics: 2-3rem, bold, monospace
- Body: 1rem, regular
- Supporting text: 0.75rem
- Micro-labels: 0.625rem, uppercase, letter-spacing: 0.05em

---

## Layout & Spacing

**Spacing Units:** Tailwind scale - 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-4 to p-6
- Module gaps: gap-6 to gap-8
- Section margins: my-8 to my-12

**Grid Architecture:**
```
Desktop (1440px+): 3-column grid, max-width 1920px
Tablet (768-1439px): 2-column grid
Mobile (<768px): Single column stack

Fixed Header: h-20
Branding Row: h-24, full-width
Module Cards: min-h-[280px], rounded-lg (8px)
Bottom Nav: h-16, fixed
```

**Responsive Containers:**
- Content padding: px-6 mobile, px-12 desktop
- Detail views: max-w-720px centered
- Modals: max-w-md centered

---

## Components

### Module Cards (Standard Structure)
```
Header (border-b): Title + Status indicator
Primary Metric: Large number (3-4rem) + label
Action Area: 1-2 buttons + secondary links
Padding: p-6 | Min-height: 280px | Border: 2px solid
```

**Variations:**
- **Madekem:** Revenue metric, "POS Order" CTA, graph background
- **CubitTek:** 3-segment weight display (monospace), "Sync Scales" CTA, pulse indicator
- **Bio Provisions:** Percentage + circular progress, "Electancy" label
- **WhatSoup:** Order count, "AI Special" CTA, order preview list
- **Media:** Status text, news ticker
- **Investor Hub:** ROI percentage, sparkline chart

### Buttons
- **Primary:** px-6 py-3, 0.875rem medium, rounded-md, full-width in cards
- **States:** hover (scale 1.02), active (scale 0.98)
- **Secondary:** Text links, underline on hover
- **Icon buttons:** 40x40px, rounded-full

### Bottom Navigation
- Fixed, z-50, 4-6 module buttons
- Icon (24x24px) + label
- Mobile: icons only, labels hidden

### Data Visualization
- **Metrics:** Monospace font, border-left accent (4px) for status
- **Progress:** Circular (80x80px), linear (h-2), always show percentage
- **Status badges:** Pill shape, px-3 py-1, 0.75rem, absolute top-right

### Modals & Alerts
**AI Special Modal:**
- Backdrop-blur-sm overlay, max-w-md centered
- Content: Icon, special name (1.5rem), price grid, margin %, ethical score
- CTAs: "Add to Menu" + "Dismiss"
- Animation: Scale 0.95→1.0 + fade (0.3s)

**Toasts:**
- Fixed bottom-right (mobile: bottom-center), 320px width
- Auto-dismiss: 4s, icon + message + close

### Icons
**Library:** Heroicons (outline: navigation, solid: status)
**Sizes:** Navigation (24px), headers (20px), inline (16px), status (12px)

**Custom Assets:**
1. **CubitTek Scale:** 160x120px SVG, rounded base with 3 glowing indicators ("1 cg 7", "4 oz", "5 lb"), pulse animation
2. **GraceNetOS Logo:** 40x40px, abstract faith+tech symbol
3. **Empty States:** 320x240px minimal line art

---

## Animation Standards

**Philosophy:** Minimal, purposeful motion

**Allowed (with timing):**
- Live data count-up: 0.3s ease-out
- Content swaps: Fade 0.2s
- Button interactions: Scale transform on hover/active
- Modal entry: Scale + opacity 0.3s
- Status pulse: 2s loop for "live" states
- Mobile menu: Slide 0.3s

**Avoid:** Parallax, continuous spins, page transitions, data hover effects, carousels

---

## Accessibility (WCAG 2.1 AA)

1. **Semantic HTML:** Proper heading hierarchy (h1→h2→h3)
2. **ARIA:** `aria-live="polite"` for real-time updates, descriptive labels
3. **Keyboard:** Full tab-index, visible focus (ring-2 offset-2)
4. **Touch:** Minimum 44x44px targets
5. **Focus:** Trap in modals, return on close

---

## Page Patterns

### Dashboard Home
```
1. Fixed Header (h-20)
2. Branding Row (CubitTek hero, h-24)
3. Main Grid (3-col desktop):
   Row 1: Madekem | CubitTek | Bio Provisions
   Row 2: WhatSoup | Media | Investor Hub
4. Fixed Bottom Nav (h-16)
```

### Module Details
- Full-screen overlay, breadcrumb navigation, close button top-left
- **Inventory Example:** Table with filters, bulk actions bar, floating add button

### Settings/Forms
- Max-w-720px centered, section headers (1.25rem, mb-6)
- Form groups: space-y-4, inputs h-12, sticky submit bar

---

## Content Density

**High-Density:** Dashboard grid, data tables (h-12 rows), metric displays
**Breathing Room:** Module gaps (6-8), modals (p-8), forms (space-y-6), headers (py-4 to py-6)
**Micro-spacing:** Icon-text (gap-2), stacked labels (space-y-1), buttons (gap-3)

---

## Special Requirements

1. **Real-time:** WebSocket connections, visual connection status indicators
2. **Voice:** Visual feedback for triggered alerts
3. **Integrations:** Toast POS, CubitTek scales - clear status displays required
4. **Faith Elements:** Scripture/ethical scores - subtle, not prominent
5. **Offline:** Graceful degradation with connection loss indicators

---

## Critical Dos & Don'ts

**DO:**
- Use monospace for all precision metrics
- Maintain 44px minimum touch targets
- Show connection status for real-time features
- Provide live region updates for screen readers
- Keep module cards min-h-[280px]

**DON'T:**
- Mix font styles within metric displays
- Animate data visualizations on hover
- Hide critical status indicators on mobile
- Use automatic carousels for important data
- Exceed 0.3s for UI transitions

---

**Token Budget Used:** ~1,850 tokens