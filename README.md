# Cronometer Photo Helper

Prototype app for a personal meal-photo workflow that recognizes repeat foods, estimates portions from your own baseline meals, and prepares Cronometer-ready entries.

## Why this direction

This is intentionally **not** trying to solve food recognition for the entire world.
It is optimized for one person who eats many of the same meals repeatedly.
That makes the problem much more realistic.

## MVP goals

- phone-friendly photo upload
- personal meal library
- baseline examples for each common meal
- rough portion estimation
- review screen before sync
- local-first persistence in the browser
- Cronometer integration later

## Recommended system design

### 1. Personal food library
For each repeat meal, store:
- meal name
- meal photos
- canonical ingredients
- saved Cronometer entry mapping
- portion variants, for example small, medium, large

### 2. Recognition flow
1. user uploads a meal photo
2. system compares it to known meals
3. system estimates the closest match and portion
4. system shows a confirmation screen
5. system writes to Cronometer only after approval

### 3. Cronometer integration
Preferred order:
1. official API or supported export/import path
2. browser automation fallback
3. manual copy-ready structured log if needed

## Current state

The prototype now includes:

- local browser storage for meal library data
- meal creation form for custom foods
- portion preset capture in grams
- baseline gallery per meal
- local image upload previews tied to meals
- review-before-sync workflow scaffolding

## Next build steps

- add meal editing and deletion
- add image analysis endpoint
- add confirmation and correction flow
- test Cronometer write path

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Notes

Photo-based nutrition is never perfectly accurate.
The point is to make logging easy, consistent, and good enough to reveal nutrient patterns over time.
