Weather Widget Notes (Spring 2018)
==================================

1. Building a minimalist weather widget strictly for the nostalgic old-school vibe: lean markup, jQuery for the requests, and just enough Bootstrap to keep the buttons tidy.
2. Keeping a personal todo list so the focus stays sharp: wire up the OpenWeather API call, print the degree symbol without hacks, and shave friction off the city input.
3. Documenting the after-hours boot sequence: run `npm install`, optionally plug in lite-server (still not configured), or simply double-click `index.html` when being lazy.
4. Reminding future-me about the API key: use a personal OpenWeather key, type it into the form each time, and do not persist it anywhere.
5. Capturing the intended flow: enter the key, pick a city name (Kyiv or London are good smoke tests), click the big blue button, or fall back to demo-mode while offline.
6. Explaining the demo button: it fetches `sample-data/demo-weather.json` via jQuery and renders it offline so there is something to poke when the API quota collapses.
7. Listing the frozen dependency versions to preserve the feeling: axios 0.18.0, bootstrap 4.1.1, jquery 3.3.1, popper.js 1.14.3.
8. Noting the UX quirks worth keeping: buttons stay disabled while waiting to avoid duplicate requests, and the retro library stack remains on purpose because that’s how the character of the app comes through.
