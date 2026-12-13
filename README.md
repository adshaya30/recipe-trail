# Recipe Trail

Recipe Trail is a mobile recipe discovery app for IN3210 (assignment index 234010). It uses TheMealDB for recipe browsing, DummyJSON for demo authentication, and a Smart Search flow on Home.

## Setup and Android run

Requirements: Node.js 22.13 or newer, npm, Android Studio/Android SDK for a local build, and an Android phone or emulator. Connect a phone with USB debugging enabled and authorize the computer, or start an emulator.

```sh
npm install
npx expo start --dev-client
```

Open the running project in the installed Recipe Trail development client. For a fresh native Android install or after adding/updating a native package, build and install it with:

```sh
npx expo run:android
```

This repository includes an `android/` development-build project. Use the existing native project rather than generating a replacement. A previous local Android build attempt was blocked in `:react-native-worklets:configureCMakeDebug[arm64-v8a]` because Gradle could not snapshot its cached `libfbjni.so` (“not a regular file”). That local cache issue has not been verified as resolved; it is separate from JavaScript checks. If it recurs, capture the current build log and repair the local Gradle cache/toolchain before judging app behavior.

## Technologies

- Expo SDK 58, React Native 0.88, TypeScript, Expo Router with typed routes
- Redux Toolkit and RTK Query
- TheMealDB recipe API and DummyJSON demo user API
- Expo SecureStore for the authentication token
- AsyncStorage for per-user favourites and other app data
- Expo Image for recipe photos and the animated transparent logo GIF
- Feather icons and shared theme tokens
- Jest with `jest-expo`; ESLint using Expo's SDK-compatible configuration

## Architecture

Routes live in `src/app/`. The root layout provides the Redux store and persistence managers; `(auth)` holds Sign In and Register, while `(tabs)` holds the Home, Favourites, Shopping List, and Profile tabs. The nested Home stack contains Home, Recipe Details, and Guided Cooking. The Details and cooking routes accept only the typed `mealId` parameter.

Feature code lives outside the route tree in `src/features/`: auth/session, favourites, search helpers, user data, and cooking. `src/services/mealApi.ts` defines typed TheMealDB queries. Shared interface elements are in `src/components/`, and palette, spacing, type sizes, and radii live in `src/theme/tokens.ts`.

Redux Toolkit provides a predictable shared state boundary for session metadata, favourites, and user-specific app data. RTK Query was chosen for recipe requests because it provides typed endpoint results, loading/error states, request caching, and request deduplication alongside the existing Redux store. Authentication tokens remain in SecureStore and are not put in Redux or AsyncStorage.

## Smart Search

Home updates the text field immediately and waits 350 ms after typing stops before running a non-empty TheMealDB `search.php?s=` request. The query is trimmed, and the active request's `currentData` is shown so an older response does not replace results for the latest query. Category chips filter the current result set locally; tapping a chip does not issue another text search. An empty query uses the three-category browse feed. Clear resets the query and category filter. Loading, retryable errors, and “No recipes found” are separate states.

## Favourites and persistence

One Redux Toolkit slice is shared by Home, Recipe Details, and Favourites. It toggles recipes by meal ID and retains the meal name, image URL, and category. The active user’s list is restored from an AsyncStorage key scoped by user ID after session restore and persisted after changes. A hydration status prevents the initial empty in-memory list from overwriting saved data; signing out clears the in-memory user data. SecureStore separately holds the auth token.

Shopping groups, category preference, and recently viewed history also use per-user AsyncStorage. A recipe is added once per shopping group, checked state is retained, and the latest five successfully opened recipes appear in Profile history.

## Demo authentication

Sign In calls DummyJSON `/auth/login`; the public demo account shown in the DummyJSON documentation is:

- Username: `emilys`
- Password: `emilyspass`

The account is public sample data; use it only for this demo. Registration calls `/users/add`, which simulates creating a user. DummyJSON does not make that newly submitted account a usable login, so return to Sign In and use an existing demo account. The login endpoint and sample credentials are documented in the [DummyJSON users API docs](https://dummyjson.com/docs/users).

## Tests and checks

```sh
npm test
npx tsc --noEmit
npx expo lint
```

The focused tests cover registration validation, favourite reducer behavior (including retaining the photo URL and ignoring toggles during hydration), and local Smart Search category filtering.

## Screenshots to capture

There are no captured app screenshots in this checkout. Add actual Android screenshots at these exact paths before submission:

- `screenshots/login.png` — Sign In screen
- `screenshots/home.png` — Home browse feed
- `screenshots/recipe-details.png` — a loaded recipe with ingredients
- `screenshots/favourites.png` — a saved recipe in Favourites
- `screenshots/smart-search.png` — a text search with category filtering visible

Use screenshots captured from the running app; do not substitute design mockups or generated images.

## Key decisions

These are decisions to review and explain in your own words for the assignment:

1. **RTK Query owns recipe request state.** This keeps API loading, failure, caching, and deduplication close to typed endpoints while the rest of Redux holds app state.
2. **Search category filtering happens on the device.** A chip selection filters the already fetched search results and avoids sending another name-search request.
3. **Persisted data is scoped by the signed-in user ID.** It prevents one user’s favourites and preferences from appearing in another user’s session.
4. **Registration is explicitly described as simulated.** This avoids suggesting that `/users/add` creates credentials that DummyJSON login will accept.

## Android smoke test

1. Launch the development build and sign in with the demo account above.
2. Browse Home, search for a recipe, pause to let the 350 ms debounce finish, then tap a category chip and clear the filters.
3. Open a recipe and verify its photo, ingredients, quantities, instructions, and Back navigation.
4. Save it as a favourite, open Favourites, remove it, then add it again and fully restart the app to verify persistence.
5. Add ingredients to Shopping List, toggle an item, revisit the same recipe and add again, and verify the checked state is kept.
6. Start Guided Cooking, move between steps, finish back at Details, then inspect Profile category preference, recently viewed, and Sign out.
7. On Sign In and Register, confirm the animated logo moves through the full animation and remains transparent; test show/hide password and invalid form messages.

Device-only checks still needed: real Android API/network behavior, SecureStore session restore after process restart, AsyncStorage persistence after a full restart, and GIF animation in the native development client. The local Gradle CMake/fbjni issue described above may block rebuilding that client.
