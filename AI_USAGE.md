# AI usage

I used ChatGPT to plan the Expo Router structure, implement parts of the Recipe Trail screens and data flow, and troubleshoot the Android build. AI also helped extract registration validation and search filtering into testable functions, draft Jest tests, and review the README. I used AI-generated cooking illustrations for the recipes with curated step images.

## A correction I made

In the initial Guided Cooking screen, the same photo of the finished dish appeared on several steps. I pointed this out while reviewing the app on my phone. A photo of the finished dish did not help someone follow an intermediate instruction such as frying onions. I asked for images that match the action in each step and limited the image set to the recipes with prepared visuals. The revised implementation looks up each photo by recipe ID and step index in `src/features/cooking/stepPhotos.ts`. Recipes without a matching photo show the written cooking step.
