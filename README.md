# Recipe Trail

Recipe Trail is a mobile recipe discovery app for IN3210 (assignment index 234010). It uses TheMealDB for recipe browsing, DummyJSON for demo authentication, and a Smart Search flow on Home.

## Setup and Android run

Install Node.js 22.13+ (22.x), npm, and the Android development tools. Set up an emulator or connect an Android phone with USB debugging enabled and authorize the computer. [Expo Android setup](https://docs.expo.dev/workflow/android-studio-emulator/)

```sh
git clone https://github.com/adshaya30/recipe-trail.git
cd recipe-trail
npm ci
adb devices
npx expo run:android --device
```

The first `run:android` generates the `android/` project from `app.json`, builds the development client, and installs it on the selected device. After installation, start Metro again with the following command when you need to work on the JavaScript or TypeScript code:

```sh
npx expo start --dev-client
```

If a Windows build fails in Ninja with a long-path `mkdir` error, use a short checkout path such as `C:\rt`. Install CMake 3.31.6 in Android Studio and set `android.cmakeVersion=3.31.6` in your Gradle user properties. For the ARM64 Android phone used in this project, the build also succeeded with the version passed directly to Gradle. With the generated `android/` directory present, run the following from the project root in PowerShell. [Expo Windows build troubleshooting](https://docs.expo.dev/troubleshooting/windows-long-paths/)

```powershell
cd android
.\gradlew.bat :app:installDebug "-Pandroid.cmakeVersion=3.31.6" "-PreactNativeArchitectures=arm64-v8a"
cd ..
adb reverse tcp:8081 tcp:8081
npx expo start --dev-client --localhost
```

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

## App screenshots

These Android screenshots were captured from the running app. Select an image to open the original file.

<div>
  <a href="screenshots/login.jpg"><img src="screenshots/login.jpg" width="220" alt="Recipe Trail Sign In screen" /></a>
  <a href="screenshots/home.jpg"><img src="screenshots/home.jpg" width="220" alt="Recipe Trail Home screen" /></a>
  <a href="screenshots/recipe-details.jpg"><img src="screenshots/recipe-details.jpg" width="220" alt="Recipe Trail Recipe Details screen" /></a>
  <a href="screenshots/favourites.jpg"><img src="screenshots/favourites.jpg" width="220" alt="Recipe Trail Favourites screen" /></a>
  <a href="screenshots/smart-search.jpg"><img src="screenshots/smart-search.jpg" width="220" alt="Recipe Trail Smart Search screen" /></a>
  <a href="screenshots/guided-cooking.jpg"><img src="screenshots/guided-cooking.jpg" width="220" alt="Recipe Trail Guided Cooking step 7 of 9" /></a>
  <a href="screenshots/dark-mode.jpg"><img src="screenshots/dark-mode.jpg" width="220" alt="Recipe Trail Home in dark mode" /></a>
</div>

Files: `screenshots/login.jpg`, `screenshots/home.jpg`, `screenshots/recipe-details.jpg`, `screenshots/favourites.jpg`, `screenshots/smart-search.jpg`, `screenshots/guided-cooking.jpg`, and `screenshots/dark-mode.jpg`.

## Key decisions

1. I used **RTK Query** because browsing and recipe details need loading, retry, and caching behavior. Keeping those concerns in the API service lets screens focus on rendering and keeps favourites in their own Redux slice.
2. I made the **category chips filter locally** because TheMealDB already returns a category with each name-search result. After the 350 ms debounce triggers the search, the user can switch categories without making another name-search request.
3. I scoped **AsyncStorage keys by user ID** so signing in as a different demo user restores that account’s favourites and preferences. I kept the access token in Expo SecureStore.

## Android smoke test

1. Launch the development build and sign in with the demo account above.
2. Browse Home, search for a recipe, pause to let the 350 ms debounce finish, then tap a category chip and clear the filters.
3. Open a recipe and verify its photo, ingredients, quantities, instructions, and Back navigation.
4. Save it as a favourite, open Favourites, remove it, then add it again and fully restart the app to verify persistence.
5. Add ingredients to Shopping List, toggle an item, revisit the same recipe and add again, and verify the checked state is kept.
6. Start Guided Cooking, move between steps, finish back at Details, then inspect Profile category preference, recently viewed, and Sign out.
7. On Sign In and Register, confirm the animated logo moves through the full animation and remains transparent; test show/hide password and invalid form messages.
