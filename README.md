# Spark to Patent

[Open the live demo](https://ghostcompilelabs.github.io/spark-to-patent/)

A browser-based innovation portfolio for the fictional AI in Network Operations challenge. Follow 30 proposals from submission through adoption, review scoring disagreements, track IP status separately, and compare spending with project outcomes.

## Try it

1. Open **Map** and assign an owner to the first flagged idea. Check the action log.
2. Open **Table**, select an idea and compare similar proposals. Simulated judging uses 40% impact, 30% feasibility and 30% novelty.
3. Explore **Budget** and **Impact** for costs and 30, 60 and 90 day reviews.
4. Use **Reset** and enter `RESET DEMO` to restore the sample dataset in this browser.

All data and judge identities are simulated. IndexedDB stores edits locally. Use fictional inputs only. The optional external patent search sends the proposal title to Google Patents when clicked. Similarity scores do not establish patentability.

## Duplicate detection

The benchmark fits TF-IDF on 18 development proposals and selects a cosine threshold by development F1. The held-out split contains 12 other proposals. The 15 positive pairs are synthetic and the remaining pairs are treated as negatives. The small sample limits generalization.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev`. Run `npm test` and `npm run build` before release. Preview with `npm run preview`.

GitHub Pages publishes the docs directory on main. Replace its generated assets with the contents of dist after rebuilding, retaining .nojekyll. Vite uses the /spark-to-patent/ base path.

Bricolage Grotesque is distributed under the SIL Open Font License in public/OFL.txt.
