# DECISIONS.md

## Decision: variants, stock, and the Fake Store API

The Fake Store API returns one image, one price, and no notion of color, size, or stock per variant — but the spec asks for color swatches, size buttons with three stock states, a quantity picker that respects stock, and a sold-out CTA. I had two options on the table.

**Option A** was to hard-code a small JSON file of variants keyed by product id, sitting in `/src/data`. Pros: fully under my control, easy to read, easy to test. Cons: it only covers the products I bothered to write entries for, and the moment someone swaps in a different product id the UI breaks. It also felt like it cheated the "fill in gaps in a spec using your own judgment" line — the right gap-filling should work for *any* product the API returns.

**Option B**, which is what I shipped, is a deterministic variant generator (`utils/variants.ts`). It hashes the product id into a seed, picks 2–4 colors and 3–5 sizes from a fixed pool, then assigns each (color, size) cell a stock number from the same hash. The output is stable across refreshes, deterministic across machines, and gives a realistic spread of in-stock / low-stock (≤4) / sold-out states without me hand-curating anything. The "brand" and the occasional "sale price" come from the same seed.

I went with B because it preserves the spec's intent (deep-linkable variants, real stock states, sold-out CTAs) for every product the API can return, not just the ones I pre-decided to support. The trade-off is that the variant data is synthetic — if this were a real backend, the same `ProductVariant` shape would come straight from the API and `buildVariants` would be deleted. The component layer (`VariantSelector`, `QuantityPicker`, the cart) doesn't know or care where the data came from, which is the point.

## What I'd clean up with more time

The cart context holds everything (items, drawer open/close, last-added timestamp) in one piece of state. It's fine at this size but I'd split the UI state (drawer open) from the domain state (items) — probably with `useReducer` for the items so the action log is testable, and a tiny separate `useDrawer` hook for the open/close. Right now `add` does too much: it updates items, sets `lastAddedAt`, and opens the drawer. That's three concerns in one function and the navbar's pulse animation depends on a side-effect of `add`, which is fragile.

The listing page fetches all products and filters client-side. That's correct for ~20 products but the wrong call at 200. I'd move to per-category fetches (`/products/category/:cat`) once the dataset grows, with the filter chips driving the requests instead of filtering in render. The current `<ProductGrid>` and skeleton layer wouldn't have to change.

Image handling is the weakest spot. The Fake Store API gives one image per product, so the "thumbnails below the main image" feature exists in code but only renders when there's more than one image — which is never, today. With a real catalog I'd want `srcSet` + multiple resolutions, `aspect-ratio` reserved in CSS to kill CLS, and lazy-loading with a blur-up placeholder. Right now images use `loading="lazy"` and `mix-blend-mode: multiply` to flatten transparent PNGs onto the card background, which works but isn't a real image pipeline.

Finally: the "Checkout" button is a no-op. I left it visible because removing it would feel stranger than leaving it, but a real flow would hand off to a Stripe Checkout session or a `/checkout` route with a form. That's a half-day of work I didn't have.
