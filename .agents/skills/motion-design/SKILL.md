---
name: motion-design
description: >-
  Principles and patterns for designing transitions, scroll effects, micro-interactions, and animated storytelling.
---

# Skill: Motion and Interaction Design

## Use when
Designing or implementing transitions, scroll effects, micro-interactions, and animated storytelling.

## Motion principles
- Purpose: each animation communicates state, hierarchy, continuity, or narrative.
- Restraint: use a few memorable moments rather than animating everything.
- Consistency: reuse timing and easing families.
- Responsiveness: avoid long blocking sequences.
- Accessibility: respect `prefers-reduced-motion`.
- Performance: favor transform and opacity; avoid repeatedly animating layout properties.

## Specification template
For each animation, document:
- Element and purpose
- Trigger
- Initial and final state
- Duration and easing
- Stagger and sequencing
- Mobile/touch behavior
- Reduced-motion alternative
- Cleanup and performance considerations

## Avoid
Scroll hijacking, forced delays before content, cursor-only functionality, excessive parallax, and animation that causes nausea or interferes with reading.
