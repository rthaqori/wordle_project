# Wordle

A Wordle clone built with React, Vite and Tailwind. The puzzle comes from the
real Wordle API — there is no hardcoded word list.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for scoring / stats / dates
npm run lint
npm run build
```

## APIs

| Purpose | Endpoint |
| --- | --- |
| Daily / archive puzzle | `GET https://www.nytimes.com/svc/wordle/v2/YYYY-MM-DD.json` → `{ id, solution, print_date, days_since_launch }` |
| Guess validation | `GET https://api.dictionaryapi.dev/api/v2/entries/en/<word>` (404 = not a word) |

* **Daily** mode fetches the puzzle for your local date. **Random** mode (shuffle
  button) fetches a random past puzzle between 2021-06-19 and yesterday.
* The NYT does not publish its list of accepted guesses, so guesses are checked
  with a dictionary API. Only a definitive 404 rejects a guess; if that service
  is slow or down the guess is accepted so the game never gets stuck.
* In development the browser calls `/api/wordle/...`, which `vite.config.js`
  proxies to the NYT (also under `vite preview`). In a production build the app
  calls the NYT directly. If the browser blocks that cross-origin request on
  your host, add a rewrite/proxy and point the app at it with
  `VITE_WORDLE_API_URL=/api/wordle` at build time, e.g. Netlify:
  `/api/wordle/*  https://www.nytimes.com/svc/wordle/v2/:splat  200`.

## Project layout

```
src/
  api/wordle.js        puzzle + word-validation API calls (timeouts, error handling)
  hooks/useWordle.js   game state machine (reducer), input, persistence, stats
  hooks/useToasts.js   toast queue
  hooks/useTheme.js    light/dark theme
  lib/game.js          guess scoring (correct duplicate-letter handling), share text
  lib/stats.js         streak / distribution maths
  lib/dates.js, storage.js, clipboard.js, constants.js
  components/          Board, Tile, Keyboard, Header, Modal, StatsModal, HelpModal, Toasts
```
