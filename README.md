# RN Starter

A premium React Native / Expo monorepo boilerplate with production-grade monetization, i18n, theming, a notification system ready to wire up, and a Cloudflare Workers API, ready to customize into your next app.

---

## What is inside

- **Monetization**: a RevenueCat paywall rendered from the store's live offering, a contextual paywall paced by a generic action counter, AdMob (banner, interstitial, rewarded) behind Google's consent gate, a payment-problem banner and an offline allowance for subscribers
- **Platform**: light / dark / system theme with RTL, 20 lazy-loaded languages (EN and FR as source of truth), local notifications ready to wire up (the one shipped is a reminder before a free trial ends, offered to the user who starts one), Play's in-app review card armed by an action, Play's flexible in-app update offered once per version, Firebase Analytics + Crashlytics, and Remote Config to tune the ad, paywall and rating cadences and the free tier without a release
- **Navigation and UI**: Expo Router with a root stack over two tabs, an onboarding navigated by step name, a floating blurred tab bar, a bottom sheet and a centred dialog kept clear of the keyboard, a confirmation built on that dialog, settings rows, a thumb-sized wheel picker, a centred column on large screens, accessibility roles and labels throughout
- **Backend (optional)**: a Cloudflare Worker (Hono) with API-key auth, a rate limiter, a server-side RevenueCat check and an FCM sender, removable in one command
- **Website**: a static Next.js site in English and French carrying the privacy policy and terms the app links to

Stack: Expo SDK 54 / React Native 0.81.5 / React 19, Expo Router 6, NativeWind 4, Zustand 5 + MMKV, TanStack Query 5, i18next, Reanimated 4 + Moti, @react-native-firebase, react-native-google-mobile-ads, react-native-purchases, expo-notifications, Hono, TypeScript strict, pnpm workspaces + Turborepo. Exact versions: `apps/mobile/package.json` and `apps/api/package.json`.

---

## Monorepo Structure

```
rn-starter/
├── apps/
│   ├── mobile/          # Expo SDK 54 / React Native app (iOS + Android)
│   ├── web/             # Next.js static storefront (EN + FR): SEO/GEO pages, privacy, terms
│   └── api/             # Cloudflare Workers API (Hono), optional
├── packages/
│   └── shared/          # The API's TypeScript types (HealthResponse, ApiErrorResponse)
├── scripts/
│   ├── setup.sh         # Interactive setup script that personalizes the template
│   ├── remove-api.sh    # Takes out apps/api, packages/shared and the app's network layer
│   ├── generate-brand-assets.py  # Draws the icon, splash, notification icon and favicon
│   ├── generate-licences.mjs     # Writes the in-app open-source licences list
│   ├── check-16kb-alignment.sh   # Fails on a 64-bit native library of an AAB not aligned to 16 KB
│   └── licences/        # Its Gradle init script and the licence texts packages do not ship
└── turbo.json
```

### Mobile app layout

```
apps/mobile/
├── app/
│   ├── _layout.tsx      # Root layout: providers + tab navigator
│   ├── index.tsx        # Home tab (premium demo)
│   ├── settings.tsx     # Settings tab
│   └── licences.tsx     # Open-source licences (a stack route over the tabs)
├── components/          # ads/, layout/, licences/, onboarding/, paywall/, settings/, ui/
├── constants/           # admob, config, freeTier, legal, rating, remoteConfig,
│                        #   licences.generated.json (generated)
├── hooks/               # usePremium, useCappedByTier, useHardwareBack, useKeyboardHeight,
│                        #   useResponsiveLayout, useSheetSnap, useTabBarPadding, ...
├── i18n/                # service.ts + languages/ (20 JSON files)
├── modules/             # local native modules: app-environment, in-app-updates, visible-rendering
├── providers/           # AdFreeProvider, QueryProvider,
│                        #   SubscriptionProvider, ThemeProvider, ToastProvider
├── services/
│   ├── api/             # adService, analyticsService, appUpdatePolicy, appUpdateService,
│   │                    #   backendClient, contextualPaywall/, crashlyticsService, engagementService,
│   │                    #   exampleService, paywallAnalytics, purchaseService, ratingService,
│   │                    #   remoteConfigService, remoteTuning, rewardedAdService
│   ├── freeTier.ts      # the free tier's figures, fixed for a launch (freeTier, syncFreeTier)
│   ├── licences.ts      # loads and groups the generated licences list
│   ├── notifications/   # permission, channel, daily and dated reminders
│   ├── promo/           # promoCoordinator (anti-stacking authority)
│   └── storage/         # mmkv, adapter, keys, domains/
├── stores/              # onboardingStore, settingsStore
└── types/               # app-wide TypeScript types
```

---

## Quick Start

### 1. Clone

```bash
git clone https://github.com/your-org/rn-starter.git
cd rn-starter
```

### 2. Run the setup script

The interactive setup script personalizes the template (app name, bundle ID, scheme, the website serving the legal pages, the support address) and copies the example secret files:

```bash
bash scripts/setup.sh
```

### 3. Install dependencies

```bash
pnpm install
```

### 4. Add Firebase and secret files

**Mobile:**

```bash
# Add your real google-services.json (Android Firebase)
cp apps/mobile/google-services.json.example apps/mobile/google-services.json
# Edit apps/mobile/google-services.json with your Firebase project values

# Add your real GoogleService-Info.plist (iOS Firebase); no example provided,
# download it from the Firebase Console and place it at:
# apps/mobile/GoogleService-Info.plist

# Fill in your real .env values
# (setup.sh creates apps/mobile/.env from .env.example if absent)
```

**API:**

```bash
# Fill in your real .dev.vars values
# (setup.sh creates apps/api/.dev.vars from .dev.vars.example if absent)
```

### 5. Start the dev server

```bash
pnpm dev:mobile     # Expo dev server
pnpm dev:api        # Cloudflare Worker local dev
```

### No backend?

`apps/api` is there for the app that needs a server of its own: the entitlement checked server-side,
push sent by FCM. Most apps need neither, and a Worker nobody deploys still costs an install, a
workspace package, a CI workflow and two `.env` variables that look wired. Take it out, with the
network layer the app keeps only to talk to it, before writing any code:

```bash
bash scripts/remove-api.sh
```

It lists what goes and asks first, refuses a working tree with uncommitted changes (git is the only
way back), and updates the lockfile. What it does not touch is the prose: the sections of
`CLAUDE.md` and this README that describe the backend.

---

## Day one: what the app needs, and what can wait

The app runs on an Android device before a single account exists. What a missing piece actually
does:

| Missing | What happens |
|---|---|
| `apps/mobile/google-services.json` | The Android prebuild refuses. The example, which `setup.sh` names after your package, is enough to build and launch; analytics and crash reports go nowhere until it is the one the Firebase Console gives you. |
| `apps/mobile/GoogleService-Info.plist` | The iOS prebuild refuses, and `pnpm --filter mobile preb` prebuilds both platforms. There is no example: use `preb:android` until the Firebase project exists. |
| AdMob ids | Nothing in development: every placement serves Google's test ads. A release requests nothing from a unit left pending, and the release workflow refuses Google's sample app id. |
| RevenueCat keys | The paywall and the onboarding's premium step say the offer is unavailable and offer a retry. `FORCE_PRO=true` in `.env` walks the Pro paths meanwhile. A release build warns about a missing or placeholder Android key. |
| `BACKEND_URL`, `BACKEND_API_KEY` | Nothing until the app calls its backend: the first call throws, naming both. |
| The website and the support address | The legal links open the placeholder domain; the release workflow refuses it. |
| `apps/mobile/keystore.properties` | Nothing until a release build, which fails on purpose and says what to write. |

### Files that are not committed

| File | Start from | Needed for |
|---|---|---|
| `apps/mobile/.env` | `.env.example` (`setup.sh` copies it) | every build; its placeholders run |
| `apps/mobile/google-services.json` | `google-services.json.example`, then the Firebase Console's | the Android prebuild |
| `apps/mobile/GoogleService-Info.plist` | the Firebase Console (no example) | the iOS prebuild |
| `apps/mobile/keystore.properties` | `keystore.properties.example` | a release build |
| `apps/mobile/release.keystore` | the `keytool` command in `keystore.properties.example` | every release build, for the life of the app; keep it where it cannot be lost |
| `apps/api/.dev.vars` | `.dev.vars.example` (`setup.sh` copies it) | the Worker in local development |

### The accounts, in order

- [ ] **Firebase**: one project, with the Android app (your package id) and the iOS app (your
  bundle id). Replace both config files: everything after this step reports its crashes. Register
  the custom dimensions before the first release (Analytics). Remote Config needs nothing more:
  every parameter is optional, and the code holds its default (Configuration, *Firebase Remote
  Config*).
- [ ] **Play Console**: create the app and upload the first build by hand to the internal track
  (Android release, *First release*), then create the subscriptions or products Pro is sold as.
  Play only lets you create them once a build that uses Play Billing is on a track.
- [ ] **RevenueCat**: a project connected to the Play app, the products imported, an entitlement
  whose identifier is `ENTITLEMENT_PREMIUM` (`'premium'`, in `apps/mobile/constants/purchases.ts`)
  with every product attached, and a current offering. The public SDK keys go in `.env`. A
  one-time product in the offering is offered when the paywall closes rather than in its plan
  list; the offering's metadata `{ "lifetimePlacement": "inline" }` lists it with the others.
  Optionally, a placement whose identifier is `onboarding_paywall` (`ONBOARDING_PLACEMENT`): the
  onboarding's premium step and exit sheet sell the offering RevenueCat serves to it, so the
  onboarding can carry its own trial or introductory price, changed from the dashboard without a
  release. With no placement, or one whose offering has no package, they sell the current offering
  like the paywall. Only that fallback has run on a phone (in Noise Remover, where this comes
  from): check a placement's own offering on a device before relying on it.
- [ ] **AdMob**: the app and one unit per placement, with the app ids in `app.config.js`, their
  publisher id in `apps/web/public/app-ads.txt` and the unit ids in `constants/admob.ts`
  (`apps/mobile/ADS.md`); for a health or other sensitive audience,
  `AD_NON_PERSONALIZED_ONLY` and its privacy-policy wording (`ADS.md` §1).
- [ ] **The website**: `apps/web` live with its legal pages filled in (Website). The Play listing
  asks for the privacy policy's URL, and the data safety form must say what the policy says.
- [ ] **Release automation**: the Play service account, the repository secrets and the `release`
  label (Android release).
- [ ] **Cloudflare**, if the app keeps `apps/api`: the Worker's secrets, RevenueCat's secret key
  among them (Configuration), then `BACKEND_URL` and `BACKEND_API_KEY` in `.env`.

---

## Analytics

Every event and its parameters are typed in `AnalyticsEventMap`
(`apps/mobile/services/api/analyticsService.ts`); a development build logs them to the console and
sends nothing. Google Analytics shows a parameter in its reports only once it is registered as a
custom dimension, and never for the events it received before: in the Firebase project's property,
before the first release, register each row below (*Admin*, *Data display*, *Custom definitions*,
*Create custom dimension*: the parameter as both name and event parameter or user property, the
scope, the meaning as description). A parameter left out is still collected, and shows in no
report.

| Parameter | Scope | Sent with | Meaning |
|---|---|---|---|
| `is_premium` | User | user property | `true` while the install holds the Pro entitlement |
| `pro_period` | User | user property | Where the install's Pro entitlement stands: none, trial, intro (an introductory price) or paid |
| `preferred_language` | User | user property | The app's language |
| `store_tester` | User | user property | `true` once RevenueCat reports a sandbox purchase on the install: a store license tester, left out of revenue analyses |
| `test_lab` | User | user property | `true` on a Firebase Test Lab device: a run of Play's pre-launch report, left out of every analysis |
| `session_count` | Event | the funnel events, `app_session_started`, `rating_ask_*` | The app's cold-start count when the event was sent, 1 on the first launch |
| `days_since_install` | Event | the funnel events, `app_session_started`, `rating_ask_*` | Whole days since the first launch when the event was sent |
| `step_name` | Event | `onboarding_step_viewed` | Onboarding step viewed |
| `from_step_name` | Event | `onboarding_back_pressed` | Onboarding step the user went back from |
| `step` | Event | `onboarding_pro_detected` | Onboarding step where an existing subscription was found |
| `outcome` | Event | `onboarding_exit_intent_outcome`, `onboarding_pro_welcome_outcome`, `restore_purchases_completed` | How the onboarding's exit sheet, its Pro welcome or a restore ended |
| `source` | Event | `paywall_*`, `purchase_*`, `restore_*`, `rating_sentiment_given`, `rating_later` | Where the paywall or purchase was opened from; for the rating, auto or manual |
| `surface` | Event | `paywall_plan_selected`, `purchase_*`, `restore_*` | Screen the purchase or restore was made on: paywall, lifetime offer, onboarding step or its exit sheet |
| `offering_id` | Event | `paywall_shown`, `purchase_started`, `purchase_completed` | RevenueCat offering shown or bought from, `none` outside one |
| `plan` | Event | `paywall_plan_selected`, `purchase_*`, `subscription_*` | Plan period selected, bought or held: weekly, monthly, annual, lifetime or other |
| `product_id` | Event | `paywall_plan_selected`, `paywall_lifetime_offer_shown`, `purchase_started`, `purchase_pending`, `purchase_completed` | Store product id |
| `default_plan` | Event | `paywall_shown` | Plan the paywall preselected |
| `selected_plan` | Event | `paywall_dismissed` | Plan selected when the paywall closed, or none |
| `has_trial_offer` | Event | `paywall_shown` | Whether a plan on the paywall offered a free trial |
| `has_trial` | Event | `purchase_started`, `purchase_cancelled` | Whether the plan the purchase started on offers a free trial |
| `trial_started` | Event | `purchase_completed` | Whether the purchase began a free trial |
| `sandbox` | Event | `purchase_completed` | Whether the store reports the purchase as a test, never charged |
| `how` | Event | `paywall_dismissed` | How the paywall was left unbought: close_button (its ✕), back (Android's back key), swipe (iOS's swipe down), lifetime_declined |
| `lifetime_offer_shown` | Event | `paywall_dismissed` | Whether the paywall closed after offering the lifetime purchase |
| `error_code` | Event | `purchase_failed`, `restore_purchases_failed`, `review_flow_failed` | Store or review failure code |
| `moment` | Event | `rating_ask_shown`, `rating_ask_unseen`, `rating_ask_suppressed` | Where the rating ask was considered |
| `reason` | Event | `rating_ask_suppressed`, `store_listing_opened` | Why the rating ask was held back, or why the store listing opened |
| `friction_reason` | Event | `rating_ask_suppressed` | Failure that muted the automatic promos |
| `likely_displayed` | Event | `review_flow_launched` | Whether Play probably showed its review card |
| `result` | Event | `rewarded_ad_result`, `app_update_answered`, `rating_ask_unseen` | How a rewarded video, the in-app update offer or an unseen rating ask ended |
| `link_type` | Event | `external_link_opened` | External link opened from Settings |
| `theme` | Event | `app_session_started`, `settings_theme_changed` | Theme chosen: light, dark or auto |
| `is_ad_free_active` | Event | `app_session_started` | Whether a rewarded ad-free window was running at launch |

Not to register: `platform` and `app_version` (Google Analytics has its own *Platform* and *App
version*), `currency` (read with the revenue), and the numbers measured rather than cut on
(`duration_s`, `time_on_paywall_s`, `time_in_store_s`, `revenue`, `price`, counts), each a custom
metric the day a report needs one. A standard property holds 50 event-scoped and 25 user-scoped
dimensions.

The funnel events (`SESSION_STAMPED_EVENTS`: `onboarding_completed`, `action_performed`,
`paywall_shown`, `paywall_dismissed` and every `purchase_*`) carry `session_count` and
`days_since_install`, added by `analyticsService.track` itself, so a funnel can be cut on the app's
first launch (`session_count` = 1), which GA4's own 30-minute session cannot tell apart. The user
properties of the same names are overwritten at every launch and cut no funnel: they are not
registered. Two explorations to save once data arrives: activation, `first_open` then
`onboarding_completed` then `action_performed`, the last two on `session_count` = 1; purchase,
`paywall_shown` then `purchase_started` then `purchase_completed`, broken down by `source`.
Both leave out the installs whose `store_tester` or `test_lab` is `true`: the team's own phones,
and the devices Play's pre-launch report installs every uploaded build on and taps through.

Also in the property, before the first release: *Data retention* set to the period the privacy
policy states, and `purchase_completed` marked as a key event. Then, on a release build (a
development build sends nothing), `adb shell setprop debug.firebase.analytics.app <package id>`
and check in *DebugView* that the funnel events carry `session_count` and `days_since_install`,
and that a license tester's purchase sets `store_tester` and sends `sandbox` = `true`. `test_lab`
shows on no phone: it appears with the pre-launch report's installs, a day or so after an upload.
On the paywall, the ✕, the back key and the lifetime offer's decline send `paywall_dismissed` with
`how` close_button, back and lifetime_declined; backing out of the store's sheet sends
`purchase_cancelled` with `has_trial` and `time_in_store_s`; a tester's trial sets `pro_period` to
trial.

---

## Native Build (Continuous Native Generation)

The native `ios/` and `android/` folders are not committed. They are fully regenerated by Expo CNG:

```bash
# Generate both platforms
pnpm --filter mobile preb

# Or per platform
pnpm --filter mobile preb:android
pnpm --filter mobile preb:ios
```

After prebuild, use:

```bash
pnpm android   # expo run:android
pnpm ios       # expo run:ios
```

Nothing under `android/` is edited by hand: the next prebuild rewrites it; what the native project
needs is a config plugin in `apps/mobile/plugins/`. `pnpm android` prebuilds only when `android/` is
missing and `build:aab` calls Gradle directly, so a build from a tree generated before a change to
`app.config.js`, `package.json`, a plugin or a file the config names stops in `preBuild`, naming the
files: regenerate it with the clean prebuild below. An icon family imported since stops `build:aab`
and `build:install` before Gradle, until it joins `KEEP_FONTS`. And when a native build breaks, never reach for
`./gradlew clean`: it wipes the `build/` folders of the React Native modules in `node_modules/`,
codegen included, which the new architecture's CMake build points at, and the build fails further
on, somewhere that looks unrelated. Start over with a clean prebuild instead:

```bash
pnpm --filter mobile preb:android --clean
```

---

## Android release (GitHub Actions)

`.github/workflows/release-android.yml` versions, builds, signs and publishes the Android app to the Play Console's **internal** track, with no local machine. It runs when a pull request carrying the **`release`** label is **merged** into `main`, or by hand (`workflow_dispatch`). Closing a pull request, or merging one without the label, releases nothing. A labelled merge appears as two runs: a short relay, then the build it starts on `main`, whose Gradle, pnpm, compiler and Metro caches are shared between releases.

The label does not exist in a new repository, and no pull request can carry one that does not: create it once, in the repository's *Labels* (`release`, with a description such as "Merging this PR into main publishes to the Play internal track"). Until then only a run by hand releases.

### Versioning

The next version comes from the Conventional Commits since `.last_release_commit`:

| Commits since the last release | Bump |
|---|---|
| a `type!:` subject or a `BREAKING CHANGE` footer | major (`2.0.0`) |
| at least one `feat:` | minor (`1.1.0`) |
| anything else | patch (`1.0.1`) |

The base is `const version` in `apps/mobile/app.config.js`, and `versionCode` follows that file's formula. Once the build is on Play, the workflow pushes `chore(release): vX.Y.Z [skip ci]` to `main` with the new version and marker; the git history is the changelog. It then tags that commit `vX.Y.Z` and publishes a GitHub release titled `vX.Y.Z: <pull request title>` (the whole title), naming the pull request; a release that never reached Play, or whose bump was refused, gets neither. The pull request's title becomes the release's name in the Play Console (`X.Y.Z: <title>`, cut at 50 characters), so lead with what the release does.

### First release

The Play Developer API only publishes to an app that already holds a build, so the first one goes up by hand:

1. Generate the upload keystore (the command is in `apps/mobile/keystore.properties.example`), copy that file to `keystore.properties` and fill it in. Keep the keystore out of the repository and somewhere it cannot be lost: every later build must be signed with it. `STORE_FILE` may be an absolute path to where it is kept. keytool's default PKCS12 store has a single password, so `STORE_PASSWORD` and `KEY_PASSWORD` hold the same value: different ones fail the build at signing, with an error that does not name the password.
2. `pnpm --filter mobile preb:android`, then `pnpm --filter mobile build:aab`; check the bundle with `scripts/check-16kb-alignment.sh apps/mobile/android/app/build/outputs/bundle/release/app-release.aab` (Play refuses a 64-bit native library not aligned to 16 KB, and the workflow runs the same check), and upload `app-release.aab` to the internal track in the Play Console. It is `1.0.0`, versionCode `1000000`. `build:aab` first writes the app's open-source licences list, Android libraries included: commit `apps/mobile/constants/licences.generated.json` as it leaves it, since the repository's copy carries no Android list until this first local build.
3. Record it with `git rev-parse HEAD > .last_release_commit` and commit the file, so the workflow's first run counts only what came after.
4. In Google Cloud, create a service account with a JSON key and enable the Google Play Android Developer API; in the Play Console, invite its email under *Users and permissions* with release rights on the app: at least the permission to release to testing tracks, since the workflow publishes to the internal track.

### Repository secrets

| Secret | Holds | Where it comes from |
|---|---|---|
| `MOBILE_DOTENV` | the whole `apps/mobile/.env` | the file's contents, never with `FORCE_FREE`, `FORCE_PRO`, `UMP_DEBUG_GEOGRAPHY` or `UMP_TEST_DEVICE_IDS` set, which every release build refuses |
| `GOOGLE_SERVICES_JSON` | `apps/mobile/google-services.json` | the file's contents, from the Firebase Console |
| `ANDROID_KEYSTORE_BASE64` | the upload keystore | `base64 -w0 apps/mobile/release.keystore` (macOS: `base64 -i`) |
| `ANDROID_KEYSTORE_PASSWORD` | the keystore's password | `STORE_PASSWORD` in `keystore.properties` |
| `ANDROID_KEY_ALIAS` | the key's alias | `KEY_ALIAS` |
| `ANDROID_KEY_PASSWORD` | the key's password | `KEY_PASSWORD` (the store's own, with a PKCS12 keystore) |
| `PLAY_SERVICE_ACCOUNT_JSON` | the Play Developer API key | the service account's JSON key |

The workflow also refuses to publish with Google's sample AdMob app id still in `app.config.js`, with the template's placeholder site or support address still in `apps/mobile/constants/legal.ts`, or with a bundle whose 64-bit native libraries (`arm64-v8a`; `armeabi-v7a` is outside Play's rule) are not aligned to 16 KB. It only **warns** when `REVENUECAT_ANDROID_API_KEY` is missing, empty or still `goog_XXXX`: that build's paywall sells nothing, but Play lets the Pro products be created only once a build is on a track. It regenerates the licences list before the bundle only when a file the list is generated from changed (the lockfile, the app's config and plugins, the in-house modules, the fonts, the generator), reusing the last release's otherwise, then checks the list names every package of the bundle it built, generating the list from that bundle and building again if not: each release ships the notices of what it carries. That file is a build input and is not committed back.

A release build made on your machine (`build:aab`, `build:install`) refuses the same development overrides as the workflow, wherever they are set: `.env`, `.env.local` or the shell: it stops before compiling and names the variable. Set it back to empty (or `false` for `FORCE_*`) and build again.

### When a release fails

- **`main` refuses direct pushes.** The version commit is pushed with the workflow's own `GITHUB_TOKEN`, which neither a ruleset nor branch protection can exempt. On a protected `main` the build reaches Play, the bump is refused, and the next run recomputes the same version, which Play rejects. Leave `main` open to that push, or give the checkout step (`actions/checkout`'s `token`) a GitHub App token or a PAT the rule lets through. The tag is pushed the same way, so a ruleset over tags needs the same treatment.
- **The tag or the GitHub release failed.** The build is on Play and `main` is bumped: create the release by hand on the bump commit (`gh release create vX.Y.Z --target <bump commit> --title "vX.Y.Z: <pull request title>"`). Do not re-run: the bump commit counts as a new change, and the run would publish an empty patch.
- **All three publish attempts failed.** Read the first attempt and the job summary before re-running: an attempt can commit its Play edit and still report failure, and the later ones then die on `apkUpgradeVersionConflict`. Bump `app.config.js` and `.last_release_commit` by hand to match what the Play Console holds: a plain re-run recomputes the same rejected version.

The AAB is kept as a build artifact only when no attempt landed; `.github/workflows/purge-artifacts.yml` clears them on demand, since Actions storage is billed on a private repository.

---

## Website (`apps/web`)

A static Next.js site, English at the root and French under `/fr`: the app's storefront, built to
be found by search engines and quoted by AI assistants, and the privacy policy and terms the app
opens from Settings and beside every buy button. Play requires a privacy policy that opens, so the
site goes live before the first release.

```bash
pnpm dev:web      # http://localhost:3000
pnpm build:web    # writes apps/web/out/
```

What it ships, every page in both languages: home, features, pricing, FAQ, about, a use-case hub
and a guide hub (one example page each), privacy, terms; a share image per page, an RSS feed of the
guides, `sitemap.xml` with hreflang, `robots.txt` naming the AI crawlers, `/llms.txt` and
`/llms-full.txt`, `/app-ads.txt` for AdMob, one JSON-LD graph per page (app, publisher, FAQ,
breadcrumbs, article, how-to), and an IndexNow submission of the pages that changed after each
deployment (Hosting). The header carries a language switcher and a Light / Dark / System theme
switcher (System by default, a forced choice remembered in the browser).

### A starting point, not a frame

The skeleton suits an app sold as a utility on Google Play, which is what Noise Remover and Deep
Focus are. Some apps call for a different site altogether: another design, other pages, another
structure. Reshape or replace it then, without forcing the app into this mould; the template is a
mock-up to start from. What stays whatever the design: `/privacy` and `/terms` at those exact paths,
nothing claimed beyond what the app does, no invented rating or price, and the SEO/GEO basics
(metadata, hreflang, structured data, `llms.txt`, a sitemap).

### Making it your app's site

Pages are data. You fill content and tables; you write no page code.

| To change | Edit |
|---|---|
| Identity: publisher, its site and Play developer page, store title, legal date, schema.org category | `lib/site.ts` |
| Figures the site states (minimum Android, languages, free limits) | `lib/facts.ts`, mirrored from the app |
| The features, their tier and whether they ship | `lib/features.ts`, copy in `content/*/features.ts` |
| The words on every page | `content/en/` and `content/fr/` (a key missing in French fails the typecheck) |
| Add a page | a key in `lib/routes.ts` (both slugs), its place in `lib/pageTree.ts`, its content |
| Screenshots in the hero and the structured data | `public/images/`, declared with their size in `lib/images.ts` |

`content/*/common.ts` `appDefinition` is the one sentence that defines the app ("X is a free
Android app that…"): the structured data, `llms.txt` and the footer open on it, and the home lead
and the first FAQ answer say it again. Write each lead and each FAQ answer so it answers on its
own, guides opening on the short answer: that first sentence is what an assistant quotes.

### Before it goes live

- `scripts/setup.sh` has written the app's name, domain, package and support address into
  `apps/web/lib/site.ts`. Fill in the rest there. **Until no placeholder is left in `SITE`, every
  page carries `noindex`**, so a half-filled site is never indexed. `publisherPlayPage` alone may
  stay empty: once the publisher's developer page is published on Play (Play Console, *Developer
  page*), its address (`https://play.google.com/store/apps/dev?id=…`) joins the publisher's
  `sameAs` in the structured data; empty, it is left out rather than a dead link.
- Replace every bracketed passage in `apps/web/content/en/legal.ts` and `fr/legal.ts`, and make
  both documents say what your app does: remove a section it does not need (notifications, for an
  app that sends none), add one for every SDK, permission or server it adds. The text is written
  for the SDKs the starter ships (AdMob, Firebase Analytics, Crashlytics and Remote Config, RevenueCat) and
  follows the categories of Play's data safety form; it is a starting point, not legal advice, so
  have it reviewed. The pages show a template notice for as long as a placeholder remains.
- Replace the bracketed copy of the other pages in `apps/web/content/*/`, rename the example
  use case and guide (key, slugs, content) and add the ones your app's searches call for.
- Put the AdMob publisher id in `apps/web/public/app-ads.txt`, in place of
  `pub-[AdMob publisher id]`: `pub-` and the 16 digits between `ca-app-pub-` and `~` in the app ids
  of `apps/mobile/app.config.js` (`apps/mobile/ADS.md`, *Before the first release*). AdMob verifies
  the app against it at the developer website the Play listing names, so list this site there. An
  app with no ads deletes the file.

### Hosting

The site is set up for **Vercel** (`apps/web/vercel.json`): create a project from the repository
with **Root Directory** `apps/web` and **Include files outside the Root Directory** on, add the
domain, and leave the rest to the file (install, build, clean URLs, security headers, caching, and
`scripts/vercel-ignore-build.sh`, which skips a deployment unless the site or a root install input
changed since the last one, or since the commit it left `main` from (the last one GitHub made in its history) on a branch's first push).
In the project's **Settings › Git**, leave **deployment_status Events** on: without them Vercel
reports no deployment to GitHub and IndexNow (below) never runs.

Vercel's **Hobby** plan is for non-commercial use only, and a site that promotes an app earning from
ads or subscriptions is commercial: it needs a Pro plan, or Vercel may pause every deployment of the
account (an app built on this starter had its site paused that way on 2026-11-24 and moved to
Cloudflare: *Moving to Cloudflare Workers*, below, is that move). On another host, the rules below
apply.

Elsewhere `out/` is plain files, and the host must:

- **Serve `/privacy` from `privacy.html`**, beside the `privacy/` folder the export also writes.
  Cloudflare Pages and Netlify do it on their own; Firebase Hosting needs `"cleanUrls": true`.
- **Send the security headers** listed in `vercel.json`, which a static export cannot set itself.

`Strict-Transport-Security` in `vercel.json` carries `includeSubDomains` for two years: before the
first deploy, make sure every subdomain of the site's domain is served over HTTPS for good, or drop
`includeSubDomains` (or the header) until it is.

**IndexNow** tells Bing (and the assistants that search with it), Yandex, Naver and Seznam which
pages changed, instead of waiting for a crawl. The key is the app's own: `scripts/setup.sh` writes
it as `apps/web/public/<key>.txt`, 32 hexadecimal characters in a file named after them, and the
template ships none, so no two apps share one. To make one by hand:

```bash
key=$(openssl rand -hex 16) && echo "$key" > "apps/web/public/$key.txt"
```

After every successful Production deployment Vercel reports to GitHub,
`.github/workflows/indexnow.yml` runs `apps/web/scripts/indexnow.mjs`: it checks that the key file
answers on `SITE.url`, reads the live `sitemap.xml` and submits the URLs whose `lastmod` is less
than 7 days old. Only the guides and the legal pages carry a `lastmod` (the others have no honest
date), so the rest go through a run by hand from the Actions tab with **all** ticked, which submits
every URL. It submits nothing while no key exists or `SITE` holds a placeholder (every page is
`noindex` then), and a failed submission never fails the deployment's check: a first deployment can
precede the domain, and the live site is unreachable until it points at the host.

### Moving to Cloudflare Workers

Cloudflare serves `out/` as a Worker's static assets: no Worker code runs and every request is a
file. The template ships Vercel's files only (Vercel would serve a `public/_headers` as a plain
file), and the move replaces them in one commit, so the rules are never live in two copies:

1. Add `apps/web/wrangler.jsonc`, named after the app (a Worker is addressed by its name on the
   account, and Workers Builds refuses a name that differs from the Worker's in the dashboard):

   ```jsonc
   {
     "name": "<app-slug>-web",
     "compatibility_date": "2026-11-26",
     "assets": {
       "directory": "./out",
       "html_handling": "drop-trailing-slash",
       "not_found_handling": "404-page"
     },
     "workers_dev": false,
     "preview_urls": true
   }
   ```

2. Add `apps/web/public/_headers`, which the export copies into `out/` and Cloudflare reads
   without serving it. Below is `vercel.json` as the template ships it, with the IndexNow key in
   place of `<key>` (`ls apps/web/public`); carry over any rule changed since:

   ```
   /*
     X-Content-Type-Options: nosniff
     X-Frame-Options: SAMEORIGIN
     Referrer-Policy: strict-origin-when-cross-origin
     Permissions-Policy: camera=(), microphone=(), geolocation=()
     Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
     Strict-Transport-Security: max-age=63072000; includeSubDomains

   /manifest.webmanifest
     X-Robots-Tag: noindex

   /llms.txt
     X-Robots-Tag: noindex

   /llms-full.txt
     X-Robots-Tag: noindex

   /<key>.txt
     X-Robots-Tag: noindex

   /_next/static/*
     Cache-Control: public, max-age=31536000, immutable
   ```

3. Add the deploy script to `apps/web/package.json`; it submits to IndexNow once the new version
   is live, and a failed submission leaves the deployment standing:

   ```json
   "deploy": "npx wrangler@4 deploy && { node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/indexnow.mjs || echo 'IndexNow submission failed: the deployment stands'; }"
   ```

4. Add `.wrangler` (Wrangler's local state) to `apps/web/.gitignore`.
5. Delete `apps/web/vercel.json` and `apps/web/scripts/vercel-ignore-build.sh`. In
   `.github/workflows/indexnow.yml`, delete the `deployment_status:` trigger, the job's `if:` and
   the step's `continue-on-error`: the deploy command submits instead, and the workflow stays for
   the run by hand.
6. In `CLAUDE.md`, *Web*, the first two rules become: "`apps/web/public/_headers` and
   `apps/web/wrangler.jsonc` are the one copy of what the export can't carry (headers, cache
   rules, clean URLs, the 404); `lib/routes.ts` the only list of pages" and "A file above
   `apps/web` the site starts reading joins the Workers Builds watch paths (README, *Website*)".
   Rewrite this Hosting section for Cloudflare.

Before pushing, `pnpm build:web`, then `npx wrangler@4 dev` in `apps/web`, serves `out/` under
these rules on `http://localhost:8787`.

Each rule of `vercel.json` lands here:

| `vercel.json` | On Cloudflare |
|---|---|
| `installCommand`, `buildCommand` | the build command below (the same filtered install, for the same reason) |
| `ignoreCommand` | the build watch paths below, the inputs `vercel-ignore-build.sh` compares |
| `cleanUrls`, `trailingSlash: false` | `html_handling: "drop-trailing-slash"`: `/privacy` answers 200 from `privacy.html`; `/privacy/` and `/privacy.html` redirect to `/privacy` |
| the 404 (`404.html` with a 404 status) | `not_found_handling: "404-page"` |
| `headers`: security headers on `/(.*)` | `_headers`, `/*` |
| `headers`: `X-Robots-Tag` on the manifest, `llms*.txt` and the key | `_headers`, one block per file (the key's by its name) |
| `headers`: `Cache-Control` on `/_next/static/(.*)` | `_headers`, `/_next/static/*` |
| redirects | none beyond the clean URLs' above; one an app adds goes in `apps/web/public/_redirects`, and a domain move's in a Redirect Rule on the old domain's zone |

Then, in the Cloudflare dashboard, *Workers & Pages › Create › Import a repository*, and the
Worker's *Settings › Build*:

| Setting | Value |
|---|---|
| Git repository | this repository, production branch `main` |
| Root directory | `/` (the lockfile, `pnpm-workspace.yaml`, `.npmrc` and `patches/` sit above `apps/web`) |
| Build command | `pnpm install --frozen-lockfile --filter web --config.node-linker=isolated && pnpm --filter web build` |
| Deploy command | `pnpm --filter web run deploy` |
| Non-production branch deploy command | `cd apps/web && npx wrangler@4 versions upload` (a branch uploads a preview version, never the live site) |
| Build watch paths | include `apps/web/*`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.npmrc`, `patches/*`: a push touching none of them builds nothing; a file above `apps/web` the site starts reading joins the list |
| Build variables | `NODE_VERSION=22` (as `engines` in `apps/web/package.json`), `SKIP_DEPENDENCY_INSTALL=1` (the build command installs the site alone; without it the whole workspace, the app included, is installed first) |
| Domain | *Settings › Domains & Routes*, a Custom Domain: its DNS must be on Cloudflare, which then creates the record and the certificate |
| Web Analytics | off: the privacy policy says the site runs no analytics |

IndexNow then runs from the deploy command, after `wrangler deploy`, with the same checks and the
same skips; the first deployments, before the Custom Domain answers, fail the submission and keep
the deployment. Once live, the build log of the next deployment shows the submission (*After it
goes live*). The warning on `Strict-Transport-Security` above still holds.

### After it goes live

- [ ] **Google Search Console** and **Bing Webmaster Tools**: verify the domain and submit
  `/sitemap.xml`. Bing's index also feeds several assistants' web search.
- [ ] **IndexNow**: run the IndexNow workflow once by hand with **all** ticked, check that Bing
  Webmaster Tools › IndexNow lists the submissions, and that the next Production deployment
  submits on its own (on Vercel it starts the workflow; on Cloudflare its deploy log shows it).
- [ ] **AdMob**: `/app-ads.txt` answers 200 with the publisher line, and the app's *app-ads.txt*
  status in AdMob says it is verified (it can take a day). Where the developer website is a
  subdomain, publish the same file at the root of the parent domain too.

### The URLs are a contract

Every build already installed opens `/privacy` and `/terms` on the domain it shipped with. So:

- The two paths are never renamed and never translated (the French pages are `/fr/privacy` and
  `/fr/terms`) and never lose their page: a dead privacy link beside a subscribe button is a Play
  review rejection, and no later release reaches the builds already out.
- Moving to another domain changes `APP_WEBSITE_URL` in `apps/mobile/constants/legal.ts` and
  `SITE.url` in `apps/web/lib/site.ts` in the same commit, and keeps the old domain redirecting
  for as long as builds carrying it are in use.

---

## Commands

All commands run from the repo root unless noted.

| Command | Description |
|---|---|
| `pnpm dev` | Turbo dev (all workspaces) |
| `pnpm dev:mobile` | Expo dev server only |
| `pnpm dev:api` | Cloudflare Worker local dev |
| `pnpm dev:web` | Next.js dev server for the site |
| `pnpm build:web` | Static export of the site into `apps/web/out` |
| `pnpm android` | `expo run:android` |
| `pnpm ios` | `expo run:ios` |
| `pnpm build` | Turbo build |
| `pnpm typecheck` | TypeScript check (all workspaces) |
| `pnpm lint` | ESLint (all workspaces) |
| `pnpm deploy:api` | `wrangler deploy` |
| `pnpm --filter mobile preb` | `expo prebuild` (generate native projects) |
| `pnpm --filter mobile licences` | Rewrite the in-app open-source licences list (`licences:android` adds the Android libraries, on a prebuilt tree; `build:aab` and `build:install` run it) |
| `pnpm --filter mobile analyze` | Android bundle broken down by package, in `apps/mobile/report.html`; run it before and after a dependency change |

### Dependency advisories

`pnpm.overrides` in the root `package.json` lifts transitive dependencies flagged by `pnpm audit` (or Dependabot) to a patched release **within the major their parent asks for** (`pkg@^N`), never across it, except where the parent accepts the next major (`zod`, which `eslint-plugin-react-hooks` takes at `^4`; `websocket-driver`, which `faye-websocket` takes at `>=0.5.1`; `uuid`, which `xcode` reads through `require('uuid').v4`). A direct dependency is bumped in its own `package.json` instead. Drop an entry once every parent asks for a patched version itself, and after any change run `pnpm typecheck`, `pnpm lint`, `pnpm build:web` and an Android export (`npx expo export --platform android` in `apps/mobile`).

Left open because no fix fits the parent:

- `tar` 7: fixed only in 8, a rewrite whose `extract` no longer returns a stream, which Expo CLI 54 pipes the native template through at every prebuild. It only unpacks Expo's own template and the project's archives.
- `image-size` 1.x: Metro calls its default export, which 2.x removed; it only sizes the project's own images at build time.
- `decode-uri-component` 0.2.x: `query-string` 7, under React Navigation, `require`s it, and 0.5 is ESM only. At worst a crafted link stalls the phone that opens it.
- The moderate `glob` 10/13 and `minimatch` 9/10 advisories, fixed only in later majors (build tools reading the project's own files), and the low `esbuild` one, under `tsup` 8 in `packages/shared` (a dev server never started there).

---

## Configuration

### Environment variables: mobile (`apps/mobile/.env`)

See `apps/mobile/.env.example` for all keys with comments. Key groups:

- **REVENUECAT_***: the two public SDK keys; the entitlement id is a constant in `constants/purchases.ts`, and the plans come from the store's current offering (the onboarding's from the `onboarding_paywall` placement when it serves one)
- **FORCE_FREE / FORCE_PRO**: development overrides of the subscription tier, never written to the offline cache; a release build refuses them, local or CI
- **UMP_DEBUG_GEOGRAPHY / UMP_TEST_DEVICE_IDS**: show Google's consent form from outside the EEA on a development build (`apps/mobile/ADS.md` §10); a release build refuses them, local or CI
- **BACKEND_URL / BACKEND_API_KEY**: points to your deployed Cloudflare Worker

AdMob identifiers are not environment variables: the app IDs are literals in
`apps/mobile/app.config.js` (Google's sample IDs until you replace them) and the ad unit IDs
in `apps/mobile/constants/admob.ts`. `apps/mobile/ADS.md` is the advertising reference:
placements, cadence, gates, and what to set before the first release.

Legal links are not environment variables either: `apps/mobile/constants/legal.ts` builds the
privacy policy and terms URLs from the app's website, beside the support address, and
`scripts/setup.sh` asks for both. A public page is not a secret, and a build keeps the links it
shipped with.

Store URLs are not environment variables either: `apps/mobile/constants/rating.ts` derives the
Play Store ones from the package id, and the App Store one waits for App Store Connect's numeric
id (`APP_STORE_APP_ID`): the bundle id opens nothing there.

### Firebase Remote Config

The app reads a few optional parameters from Firebase Remote Config (`apps/mobile/constants/remoteConfig.ts`,
read through `services/api/remoteTuning.ts`), to tune what it paces without a release. **None needs
to exist**: a parameter that is absent, malformed or out of bounds leaves the constant in the code
in force, which is also its default below. Create one in the Firebase Console (*Run › Remote
Config*) only to change a value: an integer, or `false` for a switch. A launch fetches at most
every 12 hours (every launch in a development build), and what it fetches applies from the next
launch: every value is read from what that launch activated, so nothing changes in a session (a new
install's free tier excepted, below). Nothing there decides who is Pro.

| Parameter | Default | Bounds | What it tunes |
|---|---|---|---|
| `ads_banners_enabled` | on | any value but `true`, `1`, `yes`, `on` (`t`, `y`) turns it off; empty keeps it on | both banners (`apps/mobile/ADS.md` §1) |
| `ads_interstitial_enabled` | on | any value but `true`, `1`, `yes`, `on` (`t`, `y`) turns it off; empty keeps it on | the interstitial |
| `ads_rewarded_enabled` | on | any value but `true`, `1`, `yes`, `on` (`t`, `y`) turns it off; empty keeps it on | the rewarded offer in Settings |
| `interstitial_initial_threshold` | 4 | 1 to 20 | actions between two interstitials in the first days |
| `interstitial_progressive_threshold` | 2 | 1 to 20 | actions between two interstitials after them |
| `interstitial_ramp_up_days` | 7 | 0 to 60 | days after install before the second threshold |
| `interstitial_min_interval_s` | 90 | 30 to 3600 | seconds between two interstitials |
| `paywall_min_actions` | 10 | 1 to 100 | actions before the contextual paywall |
| `paywall_cooldown_days` | 3 | 1 to 90 | days after a contextual paywall, doubled after each |
| `paywall_lifetime_cap` | 4 | 0 to 20 | contextual paywalls an install ever sees |
| `rating_min_days_since_install` | 2 | 0 to 60 | days after install before the rating ask |
| `rating_min_sessions` | 2 | 1 to 20 | sessions before the rating ask |
| `rating_min_actions` | 7 | 1 to 50 | actions before the rating ask |
| `rating_request_cap` | 3 | 1 to 5 | rating asks in a streak |
| `rating_cooldown_days` | 14 | 1 to 180 | days after a rating ask, multiplied after each |
| `rating_backoff_multiplier` | 3 | 1 to 5 | that multiplier |
| `rating_soft_reset_days` | 180 | 30 to 730 | days after the last ask before a new streak |
| `free_ad_free_minutes` | 60 | 5 to 1440 | minutes without ads a rewarded video grants |

A switch turns off only what the code enables: `AD_*_ENABLED` set to `false` stays off whatever
is published. The four rating cadence values are taken together: a set that breaks
`rating_soft_reset_days > rating_cooldown_days × rating_backoff_multiplier^(rating_request_cap − 1)`
falls back to the four defaults, since the cap would never bind.

The free tier's figures (`free_*`) are what the app states and enforces, so they hold for a whole
launch: `freeTier()` reads them once per launch, from what was last stored after an activation. A
new install, with nothing stored, waits for its first fetch instead and applies it in its first
session, unless a screen already read the tier; offline, it keeps the defaults until a launch that
fetches.

### Environment variables: API (`apps/api/.dev.vars`)

See `apps/api/.dev.vars.example` for all keys. For production, set these as Cloudflare Worker secrets:

```bash
wrangler secret put API_KEY
wrangler secret put FIREBASE_PROJECT_ID
wrangler secret put FIREBASE_CLIENT_EMAIL
wrangler secret put FIREBASE_PRIVATE_KEY
wrangler secret put REVENUECAT_SECRET_API_KEY
```

`REVENUECAT_PROJECT_ID` is not a secret: it sits in `[vars]` in `apps/api/wrangler.toml`. Until it and
`REVENUECAT_SECRET_API_KEY` are both set, the Worker's entitlement check lets every caller through
and says so in its logs. The KV namespace that caches its answers is created by the first
`pnpm deploy:api`.

---

## License

MIT
