# Product

<!-- impeccable:product-schema 1 -->

Drawn from `CONTEXT.md` (the team's product truth) and the A3 design brief; not a separate interview.

## Platform

web

## Users
Class 11 and 12 science students in India doing the simple pendulum practical, in crowded labs or at home. The phone is propped about 1.5 m from a real pendulum, in mixed classroom light, while the student handles the bob. Secondary: a teacher running a class demo with one phone on a projector.

## Product Purpose
The phone watches a real pendulum through its camera, measures the period and g, finds the student's technique mistake, explains and corrects the result, then runs a short viva on that mistake. Success: the student knows why their g came out off and how to redo it.

## Positioning
Other apps turn the phone into the instrument. AirLab watches the student's own apparatus and acts as the examiner: physics decides the mistake and the correction; the language model only rewrites text.

## Operating Context
One run: Setup (string length in metres, language) → Live (tap pivot, tap bob, Start, release, 10 swings or 30 s) → Result (g measured, g corrected, main mistake, explanation) → Viva (spoken question, three options) → Practical record (aim, apparatus, observations, result, interpretation). Phones: OPPO K13 Turbo Pro now, iQOO 16 at the finale. Chrome on Android and a Capacitor APK.

## Capabilities and Constraints
- No server, no accounts, no analytics. Camera frames never leave the phone. Works offline after the first visit.
- All copy comes from `@airlab/content` keys (English, Hindi, Telugu, Tamil). No hard-coded strings in the app.
- AI tiers Full, Lite, Basic; Basic has no model and must be complete on its own. Voice may be missing for a language: show the text.
- Touch targets at least 48 px; works one-handed.

## Brand Commitments
Name AirLab. Tagline "Your phone watches, measures and teaches." Plain words a Class 11 student understands, no em dashes, no hype, numbers with units.

## Evidence on Hand
No real photographs, logos, testimonials or accuracy figures yet. Accuracy numbers come from the 26 labelled clips later; never show a figure before it exists.

## Product Principles
1. Physics judges, AI teaches: every number on screen comes from the measurement.
2. Readable from the bench: what matters during a run is legible at 1.5 m.
3. The student's own run is the content: show their numbers, their mistake, their record.
4. Works without the extras: no model, no voice, no network still gives a full run.

## Accessibility & Inclusion
WCAG AA contrast at least; bright classroom light raises the bar for the Live screen. Indic scripts (Devanagari, Telugu, Tamil) must render in the viva. Keyboard and screen reader basics for the web build.
