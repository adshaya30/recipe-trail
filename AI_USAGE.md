# AI usage record

AI assistance was used during implementation and review of Recipe Trail. The work visible in this checkout includes Expo Router typed navigation and screen scaffolding; TheMealDB RTK Query integration; DummyJSON authentication and session handling; AsyncStorage persistence for favourites and user data; Smart Search debounce and local category filtering; Shopping List, Guided Cooking, and Profile flows; and the shared animated Recipe Trail logo component using the provided GIF. For Phase 6, AI also inspected these flows, extracted the existing registration validation and Home category filter into testable helpers, added Jest coverage, corrected lint findings, and drafted project documentation.

The project was checked with local commands listed in README.md. No Android device run or visual device capture was available during this work, so those results are not claimed here. Review the code and documentation, and rewrite this record to match your own understanding and course disclosure requirements.

## Correction example to complete

I cannot verify a specific instance in the available work history where you corrected an AI-generated suggestion. Do not invent one. Before submission, add a true example in your own words if applicable:

> I asked the AI to __________. I corrected it by __________ because __________. The final implementation changed by __________.

The history does show your explicit direction to follow the project’s Expo Router typed-route requirements and your provision of the exact local animated logo asset. Those are confirmed user instructions, but they are not presented here as proof of a corrected AI suggestion.

## Three-minute narrated demo checklist

### App flow — about 1 minute

- [ ] **0:00–0:10** Sign in with `emilys` / `emilyspass` and arrive at Home.
- [ ] **0:10–0:23** Open a recipe, point out its live details, save it as a favourite, and return.
- [ ] **0:23–0:35** Fully restart the app, sign back in if prompted, and show the saved favourite survived.
- [ ] **0:35–1:00** Search for a recipe, wait for results, select a category chip to narrow the current results, and show the no-results/clear behavior if time allows.

### Code walkthrough — about 2 minutes

- [ ] **1:00–1:25 — Typed navigation:** Show `src/app/` route groups and the `[mealId]` Details route; point out that navigation passes only `mealId`.
- [ ] **1:25–1:55 — API and state:** Show the typed RTK Query service in `src/services/mealApi.ts`, the store, and the shared favourites slice.
- [ ] **1:55–2:20 — Storage:** Show SecureStore token handling and per-user AsyncStorage keys/persistence for favourites and app data.
- [ ] **2:20–2:40 — Tests:** Show the validation, favourites, and search category tests and the passing test command output.
- [ ] **2:40–3:00 — Smart Search:** Show the 350 ms effect in Home and the pure local category filter helper/test; explain why chip taps do not refetch the name query.

## Submission checklist

- [ ] Run the app on Android and capture the five screenshots listed above.
- [ ] Verify the end-to-end login, details, favourite persistence, and Smart Search path on device.
- [ ] Add your own explanation of the key decisions and a real correction example if required by the course.
- [ ] Confirm AI disclosure wording matches the course policy.
- [ ] Review all changed files and only then decide whether to commit and push.
