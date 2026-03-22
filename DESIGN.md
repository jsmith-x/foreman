# Blueprint Noir: Design System Specification

### 1. Overview & Creative North Star
**Creative North Star: The Technical Architect**
Blueprint Noir is a design system that rejects the "softness" of modern consumer web design in favor of the precision, rigor, and functional aesthetics of technical engineering drawings. It is inspired by CAD interfaces, architectural blueprints, and command-line terminals.

The system breaks away from standard templates by utilizing a **"Drafting Table" layout**—characterized by sharp 0px corners, hairline borders, and obsessive labeling of every interface element. It uses a high-contrast dark palette with luminous accents to create a sense of depth and digital craftsmanship.

---

### 2. Colors
The palette is a sophisticated mix of deep "Midnight Navy" and "Slate" tones, accented by high-frequency whites and "Cyan" highlights.

*   **Primary (#FFFFFF):** Used for critical data, active headings, and high-impact CTAs.
*   **Secondary (#8892B0):** Used for metadata, labels, and secondary UI elements to provide a clear hierarchy.
*   **Tertiary (#64FFDA):** The "Status" color. Used for progress, success, and interactive "circuit" highlights.
*   **Neutral (#0A192F):** The foundational ink.

**The "No-Line" Rule & Boundary Strategy:**
While most systems avoid lines, Blueprint Noir uses them intentionally but sparingly. Sectioning is primarily achieved through **Background Color Shifts** (e.g., `#020C1B` for navigation vs `#0A192F` for main workspace). When lines are used, they must be "Hairline" (1px) with low opacity (`outline-variant` at 20-30%) to simulate drafting lines rather than structural containers.

**Surface Hierarchy:**
*   **Lowest (#020C1B):** Permanent structural foundations (Sidebars, Footers).
*   **Base (#0A192F):** The main canvas.
*   **Low (#112240):** Nested cards and active interactive zones.
*   **Highest (#233554):** Pop-overs and search bar backgrounds.

---

### 3. Typography
Typography is treated as an engineering annotation. It prioritizes clarity and a "technical" feel through a mix of variable-width grotesques and monospaced fonts.

*   **Display / Large Headlines:** 2.25rem (36px). Space Grotesk (Light). Tracking: Tight (-0.02em). Used for master project titles.
*   **Sub-headlines:** 1.125rem (18px) to 1.25rem (20px). Space Grotesk (Medium). Tracking: Wide (+0.2em). Always Uppercase.
*   **Technical Labels:** 8px to 10px. JetBrains Mono. Tracking: Widest (+0.3em). Used for ID numbers, timestamps, and status indicators.
*   **Body Text:** 0.875rem (14px). Inter. Used for descriptions and communication logs.

---

### 4. Elevation & Depth
Depth is conveyed through **Tonal Stacking** rather than shadows. 

*   **The Layering Principle:** A card does not float over the background; it is an "inset" or "cut-out" defined by its container color (`surface-container-low`).
*   **The "Ghost Border":** Components use `outline-variant` (#233554) at 1px width. Active states use a solid white border to "highlight" the selection.
*   **Glassmorphism:** Navigation headers use a 95% opacity blur (`backdrop-filter: blur(8px)`) to suggest the interface is a semi-transparent overlay on a data grid.
*   **Background Pattern:** A 40px grid pattern (using `#64FFDA` at 5% opacity) must be present on the base `surface` to reinforce the blueprint metaphor.

---

### 5. Components
*   **Buttons:** Rectangular (0px radius). Primary buttons use a white outline with mono text. On hover, they invert to solid white with dark text.
*   **Kanban Cards:** Transparent background with `outline-variant` borders. Features "Technical Drawing Accents"—small 2px corner brackets in white to indicate "selected" or "active" states.
*   **Progress Bars:** Hairline-thin (1px). The track is `surface-container-highest`, the indicator is solid `primary` or `tertiary`.
*   **Tags/Chips:** Small, mono-spaced text inside a 1px border. No background fill unless active.
*   **Side Navigation:** Ultra-compact (20w). Uses vertical text/icons to maximize horizontal workspace. Active items use a "Marker" (solid 2px left border).

---

### 6. Do's and Don'ts
**Do:**
*   Use uppercase for all labels and technical metadata.
*   Maintain a 0px border radius across all components.
*   Use JetBrains Mono for any value that is computer-generated (IDs, dates, counts).
*   Align elements to the 40px background grid.

**Don't:**
*   Use rounded corners (unless for circles/avatars).
*   Use heavy drop shadows (use background color shifts instead).
*   Use "Natural" or warm colors. Keep the palette cold and digital.
*   Allow text to touch borders; maintain tight but consistent internal padding (p-5).