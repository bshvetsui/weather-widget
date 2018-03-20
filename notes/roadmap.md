# Weather Widget Roadmap (March 2018)

## Current behavior
- Manual city + API key entry, demo JSON loader, barebones inline alerts, and no persistence for anything.
- Only metric output with a basic list of stats; no icons, no feels/min/max separation beyond the raw numbers.
- History keeps the last five city names in memory only, so a refresh wipes recent context.
- Buttons lock during requests, but there is no progress indicator besides a short text string.

## Additions to pursue
- Clean up the form experience (auto-trim values, smarter placeholders, clearer validation messaging).
- Surface richer weather details: icon art, min/max, humidity, pressure, visibility, sunrise/sunset, and coordinates.
- Offer a Celsius/Fahrenheit toggle that updates both the fetch parameters and the rendered labels.
- Persist the last successful city + unit preferences in `localStorage` (without storing the API key) and repopulate the fields on load.
- Turn the history list into quick-fill shortcuts and allow clearing it without reloading.
- Add a compact status bar that shows the last update time, request duration, or error detail to reduce console dependency.
- Provide a "quick cities" strip to prefill Kyiv, London, etc., so testing new styling does not require typing.
- Make the demo data act as an automatic fallback whenever the live call fails with a network error.
- Break result rendering into smaller helpers so formatting logic stays readable and easier to extend.
