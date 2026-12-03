---
'@speedernet/ui': minor
---

Add a density setting: `--speed-density` (1 by default, bounded to 0.75–1.25) scales spacing, control heights and font sizes at once, on `:root` for the whole application or on a container with `.speed-density-compact` (0.85), `.speed-density-dense` (0.75) or `.speed-density` with your own `--speed-density`; text never goes under 12px (body text under 14px), touch targets stay at least 44px high on a touch screen, and nothing changes for an application that does not set it.
