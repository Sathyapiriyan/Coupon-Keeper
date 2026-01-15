# Coupon Wallet Application - Design Guidelines

## Design Approach
**Selected Framework:** Material Design 3 with Tailwind implementation
**Rationale:** Utility-focused application requiring clear information hierarchy, efficient scanning, and mobile-first interactions. Material Design provides excellent mobile patterns for filtering, card-based content, and touch-friendly controls.

## Typography System
- **Primary Font:** Inter (Google Fonts)
- **Hierarchy:**
  - App Title/Headers: text-2xl font-bold
  - Coupon Titles: text-lg font-semibold
  - Store Names: text-base font-medium
  - Discount Values: text-3xl font-bold (primary emphasis)
  - Body/Details: text-sm font-normal
  - Labels/Meta: text-xs font-medium uppercase tracking-wide

## Layout & Spacing System
**Spacing Units:** Tailwind 2, 3, 4, 6, 8, 12, 16
- Card padding: p-4
- Section gaps: gap-4
- Container padding: px-4 py-6
- Bottom nav clearance: pb-20

**Layout Structure:**
- Mobile-first single column with max-w-md mx-auto for tablet/desktop
- Fixed top header with filter controls
- Scrollable coupon card grid
- Bottom navigation (optional but recommended)

## Component Specifications

### Filter Button & Dropdown
**Button Design:**
- Position: Top-right of header bar
- Style: Rounded-lg px-4 py-2.5 border border-gray-300 bg-white
- Icon: Filter icon (Heroicons) + text "Filter" + chevron-down
- Typography: text-sm font-medium
- Shadow: shadow-sm for subtle depth

**Dropdown Menu:**
- Width: w-72 (fixed width for consistency)
- Position: Absolute right-0 top-12
- Background: bg-white rounded-lg shadow-xl
- Border: border border-gray-200
- Padding: p-4
- Structure: Two collapsible sections with divider

**Store Section:**
- Header: text-sm font-semibold mb-3 with expand/collapse icon
- Checkboxes: Custom styled with accent color
- Layout: Each store as flex items-center gap-3 py-2
- Store logo: w-8 h-8 rounded-md
- Store name: text-sm
- Coupon count badge: text-xs bg-gray-100 px-2 py-0.5 rounded-full

**Expiry Date Section:**
- Header: Same styling as Store section
- Options: Radio buttons (single selection)
  - "Expiring Soon (7 days)"
  - "This Month"
  - "Next 3 Months"
  - "All"
- Spacing: py-2 between options

**Dropdown Footer:**
- Two buttons: "Clear All" (text-sm text-gray-600) + "Apply" (primary button)
- Layout: flex justify-between pt-4 border-t

### Coupon Cards
- Container: bg-white rounded-xl shadow-md overflow-hidden mb-4
- Layout: Two-section design
  - **Left Section (Discount):** w-28 bg-gradient (primary color) flex flex-col items-center justify-center
    - Discount value: text-3xl font-bold
    - "OFF" text: text-sm font-medium
  - **Right Section (Details):** flex-1 p-4
    - Store logo: w-12 h-12 absolute top-3 right-3 rounded-lg
    - Store name: text-xs uppercase tracking-wide mb-1
    - Coupon title: text-lg font-semibold mb-2
    - Expiry: text-xs flex items-center gap-1 with clock icon
    - Code section: mt-3 pt-3 border-t with dashed border pattern
    - Code display: bg-gray-50 px-3 py-2 rounded font-mono text-sm with copy icon

### Header Bar
- Height: h-16 fixed top-0 w-full bg-white border-b
- Content: flex items-center justify-between px-4
- Left: App title "My Coupons" text-xl font-bold
- Right: Filter button + notification bell icon
- Shadow: shadow-sm

### Empty States
- Centered content with illustration placeholder
- Message: text-lg font-medium mb-2
- Subtext: text-sm text-gray-500
- CTA: Primary button "Browse Stores"

## Images Section

**Store Logos (Essential):**
- Size: 48x48px minimum for card display, 32x32px for filter checkboxes
- Format: Square with rounded corners (rounded-lg)
- Placement: Top-right of coupon cards, left side of filter checkboxes
- Style: Clean, recognizable brand marks on transparent/white backgrounds

**No Hero Image:** This utility app launches directly into the coupon list view. Hero sections would delay access to primary content.

**Coupon Background Patterns (Optional):**
- Subtle geometric patterns or gradients within the left discount section
- Low opacity to maintain text readability

## Interactive States
- Cards: Tap reveals full coupon details with bottom sheet
- Checkboxes/Radios: Scale transform on selection
- Filter button: Shows active filter count badge (bg-primary rounded-full w-5 h-5 top-right)
- All touch targets: Minimum 44x44px

**Consistent Application:** All form inputs use identical styling patterns - checkboxes and radios maintain consistent spacing (py-2), label typography (text-sm), and interactive states throughout the filter dropdown.