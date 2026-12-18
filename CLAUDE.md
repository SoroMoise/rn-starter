# CLAUDE.md

The rules whose breach is a real mistake, and where the detail lives; the code is the rest. A change that alters something documented here updates it in the same change, surgically, without being asked. Keep it in English.

Also: `README.md` (setup, release, website), `apps/mobile/ADS.md` (every ad placement; updated with any ad change), `docs/boilerplate-audit/ROADMAP.md` §4 (decisions already taken: read before re-opening one).

## Project

Template for a premium Expo app (placeholders `RN Starter` / `rn-starter` / `com.yourcompany.rnstarter`): `apps/mobile`, optional `apps/api` (Cloudflare Worker) with `packages/shared`, `apps/web` (static site).

**`scripts/setup.sh` sweeps the identity and must stay exhaustive**: anything new that hardcodes the name, slug, package id, site or support address joins it; a local module's Android package is `com.yourcompany.<name>`.

## Commands

Root: `pnpm dev | dev:mobile | dev:api | dev:web`, `build:web`, `android | ios`, `build`, `typecheck`, `lint`, `deploy:api`. In `apps/mobile`: `preb` / `preb:android` / `preb:ios`, `build:aab`, `build:install`, `licences` / `licences:android`, `analyze`.

`ios/` and `android/` are NOT committed (CNG, a decision): `pnpm --filter mobile preb` generates them.

## Build & release

- **Never hand-edit `android/`** (prebuild regenerates it): a config plugin in `apps/mobile/plugins/`. **A file a plugin reads joins `withPrebuildStamp`'s inputs**: `preBuild` refuses a tree generated from other inputs, since `expo run:android` prebuilds only a missing `android/` and `build:aab` calls Gradle directly; a release step writing a stamped file runs before the prebuild.
- **Never `./gradlew clean`** (it wipes codegen under `node_modules/`): `pnpm --filter mobile preb:android --clean`.
- **Release signing is `withAndroidSigning`** (`keystore.properties`; else the debug keystore, which Play refuses).
- **A release build refuses `FORCE_FREE`/`FORCE_PRO` or a consent test aid** (`withReleaseEnvGuard`); no bypass: Pro in a release comes from a license tester's purchase. A missing or placeholder `REVENUECAT_ANDROID_API_KEY` only warns (Play lets the products exist only once a build is on a track).
- **`withCrashlyticsMapping` uploads only when `CI=true`** (a local build must not replace the live mapping).
- **Every 64-bit native library is aligned to 16 KB** (Play refuses the bundle, a 16 KB device cannot load it): the release checks the AAB with `scripts/check-16kb-alignment.sh` before publishing; a local module's CMake passes `-DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON` itself (React Native's Gradle plugin gives it to the app project only).
- **An object nested in a local Expo module's options never carries `null`/`undefined`**: expo-modules-core's `Any` converter throws on it before the module runs, and the call fails with no code the app knows. Omit the key, or pass the object as an argument of its own.
- **Import an icon family by subpath** (`@expo/vector-icons/Ionicons`): `withAndroidFontFilter` strips fonts outside `KEEP_FONTS`. Its prebuild refuses an imported family missing from the list; one imported after the prebuild is caught by `build:aab` and `build:install`, which run that check before Gradle (the sources it reads are no stamp input, or every edit would ask for a prebuild).
- **A declared permission is a promise on the store listing**: a permission in `android.blockedPermissions` fails at runtime, never at build; the feature needing it unblocks it (`withManifestPermissions` drops the removal a prebuild without `--clean` leaves behind). `POST_NOTIFICATIONS` and `RECEIVE_BOOT_COMPLETED` are never blocked.
- **A hardware feature Play infers is made optional by `withOptionalHardwareFeatures`** (left required, the portrait lock's `screen.portrait` and NetInfo's `wifi` keep the app off Chromebooks, Android XR and devices without Wi-Fi); one the Play Console names next joins its list. The portrait lock stays.
- **A Play declaration is a form, not a design constraint**: never narrow a feature to avoid one; what binds is a plain disclosure before the system dialog.

### Continuous delivery

`.github/workflows/release-android.yml` releases a PR merged into `main` with the `release` label to Play's internal track. README, *Android release*, is its human half: update both.

- **`const version` and the `versionCode` formula in `app.config.js` stay in step** with `compute-android-version.sh`.
- **The PR title becomes the Play release name** (`<version>: <title>`, cut at 50 chars) **and the GitHub release's** (`vX.Y.Z: <title>`, whole): lead with subject and action.
- **The tag `vX.Y.Z` sits on the bump commit**: a release that never reached Play, or whose bump was refused, gets no tag and no GitHub release; re-running a release whose bump landed publishes a new, empty patch.
- If all 3 publish attempts fail, read the **first** before re-running (an attempt can land and still report failure).
- The version bump and the tag push with `GITHUB_TOKEN`: a `main` or tags closed to direct pushes refuse them after the build reached Play.

## Navigation

- **A screen that covers the tabs is a stack route beside `(tabs)`, never a tab.**
- **What owns the screen without being a route handles the back key** (`BackHandler`); a route uses `useHardwareBack`.
- **What navigates with no screen asking (a notification tap, a link or shortcut read at mount, `<ExitToHome />`) waits for `useNavigationReady()`, never `useRootNavigationState()?.key`** (keyed from the first render): the root layout's effects, and a screen's first effect on a cold start, run before the root navigator registers, and a `router.push`, `setParams` or `resetToHome` from one throws "Attempted to navigate before mounting the Root Layout", which blanks a release build.
- **A flow that ends resets the stack with `resetToHome()`** (`utils/navigation.ts`) or `<ExitToHome />`, never `router.replace('/')` or `<Redirect href="/" />`: it pops to `(tabs)` and `navigate`s to the tab, since a `replace` over a stack route gives `(tabs)` a new key and rebuilds every tab.
- **What a screen needs only when something happens is read then** (`currentPath()`, never `usePathname()`, which renders the reader again at every navigation); **what it read at mount is read again with `useRefocusEffect`**, which skips the focus that comes with the mount (expo-router's `useFocusEffect` tells that focus one render late, after every mount effect has run).
- **The onboarding moves by step name, never index**; a swipe does what the step's button does, never more (a purchase is never a swipe); neighbour steps mount ahead, so nothing visit-only runs on mount. **A swipe lands on its page and waits for the step** (`OnboardingPager`: the step's change settles the pager, no new drag starts before it; an action that leaves the step where it is, seen in the render that commits with it, sends the page back), never springs back on a timer: a render slower than the slide sent the page back, then forward again.
- **On the selling step the back key does what its skip does** (the exit intent, then Home), never steps back, and nothing while a purchase is in flight; the arrow and the swipe still step back. Stepping back led to a second back that left the app with the onboarding unfinished.
- **The onboarding ends on the entitlement, never a purchase call** (`purchasePlan()` resolves before React commits the tier).

## State and storage

- **MMKV is the only key-value store; no AsyncStorage** (it brings back the boot gate). `persist` wraps values in `{ state, version }`.
- **What a store's `merge` changes is written once after hydration** (`persist` writes on `setState` only): raise a module flag in `merge`, then in `onRehydrateStorage` clear it and `queueMicrotask(() => useStore.setState({}))` (the microtask is required).
- **What grants something lives in the encrypted instance only** (`secure.ts`, kept off backup by `withBackupRules`); its key never changes once released. **Never encrypt the main instance.**
- **The action counter is fed by `recordAction()` only**, never reset.
- **A last-used setting is remembered per feature, never by default**; one a tier gates is a preference, clamped on every read. **A free-tier limit applies on read, never on write.**

## Services and analytics

- **A screen view is the route's pattern (`useSegments()`), never its pathname** (a dynamic value would reach Analytics); a route whose name is sensitive takes a dynamic segment (`add/[kind]`).
- **What a funnel reads is stamped inside `analyticsService.track`, never by its caller** (`SESSION_STAMPED_EVENTS`): `session_count` is the app's cold-start count from `engagementService.currentSession()`, never GA4's 30-minute session, beside `days_since_install`; an event a funnel starts reading joins the list.
- **A parameter shows in GA4's reports only once registered as a custom dimension, and never for the events before**: a new one joins README, *Analytics*, in the same change, with its scope and meaning.
- **Notifications**: the feature that needs the permission asks, where the user sees what it buys; whether to ask is the OS's answer, never an app flag (it rides backup); past a permanent denial (`canAskAgain: false`) the way left is `notificationService.openSystemSettings()`. **The schedulers never ask and never reject**: `syncDailyReminders` and `syncReminder` (one dated notification per group, `null` or a past date clearing it) cancel their group then schedule, queued, and resolve `permission_missing` or `failed`. **A channel is created by its first scheduling, never at launch** (no channel nothing posts on is listed); `renameNotificationChannels` re-applies the names of those that exist when the language changes. A channel's sound is frozen at creation (new sound, new id). The foreground handler always asks for the sound (else no heads-up banner).
- **The permission request goes through `drawBehindSystemDialog`** (`modules/visible-rendering`): Android's dialog pauses the activity without hiding it, and React Native stops mounting on that pause, so what moves behind it froze, then jumped. It resumes only Fabric's frame callback, only while a wrapped request is pending: Reanimated's loop would post its callback twice and React Native never resumes `WorkletsModule` (every worklet frozen for good), and app-wide the screen would draw what JS decided for the background (a Home press, an ad, the billing sheet). AppState and JS timers stay paused. Another dialog over something moving takes the same wrapper.
- **`patches/expo-notifications@0.32.17.patch` must survive every bump** (re-cut it). It declares `aps-environment`: the iOS App ID needs Push Notifications or signing fails.
- **expo-notifications' keep rule goes through `extraProguardRules`** (`app.config.js`): 0.32 never hands it to R8, which then breaks every scheduled notification in a release only. Drop it once the package registers it as a consumer file (57.0.3).
- **Remote Config tunes, it never decides the entitlement** (`remoteConfigService`, keys in `constants/remoteConfig.ts`, typed readers in `remoteTuning`, every parameter in README, *Firebase Remote Config*): the constant in the code is the default and the fallback for a missing, malformed or out-of-bounds value (`number({ key, fallback, min, max })`), and a switch only turns off what the code enables. A pure policy is handed its tuning in its state, never reads the service. **It fetches with `fetch()`, never `fetchConfig()`**: RNFB 24.0.0's modular `fetchConfig` throws before any request, so nothing ever fetched. What a launch fetches is activated at the next, and every reader reads what its launch activated, frozen at `init()` (`launchValues`), so nothing changes mid-session; an install's first sync of the free tier activates early and stores the live values (`activatedFreeTier`) for `freeTier()`, below; ads wait for `init()` (local) before the consent form.
- **`promoCoordinator` decides every interruptive surface**: no stacking, one automatic interruption per session; a user-opened paywall spends none. A failure not the user's own mutes automatic promos for 10 min (`markFriction`).
- **Reminders are inexact**: Play grants `USE_EXACT_ALARM` only to alarm, timer and calendar apps.
- **In-app updates: nothing installs on its own** (only the user's *Restart* calls `completeUpdate`). A downloaded update is `AppUpdateIsland`, a pill under the status bar on the tabs (clear of every banner without measuring one) that unfolds into a `ModalDialog`; *Later* hides both for the launch. **Play's sheet and the automatic rating ask wait while a sheet or dialog is up** (`overlayStore`'s count, raised by `useOverlayHold` in `ModalBottomSheet` and `ModalDialog`; the update tried again every 2 s, the ask settled again once the count is back to 0): a new modal shell holds it too.

## Data fetching

- **Connectivity is `useNetworkStatus`'s one NetInfo subscription** (unknown = online); it never decides the entitlement.
- **Anything added only for the backend joins `scripts/remove-api.sh`'s list in the same change.**

## Monetization

- **AdMob ids are literals, never `.env`; a pending unit resolves to `null` and requests nothing**; never lend a placement another's unit; `__DEV__` uses `TestIds`.
- **The app ids' publisher id is `apps/web/public/app-ads.txt`'s** (AdMob verifies the app at the developer website on its Play listing): they change together.
- **Nothing requests an ad on a Firebase Test Lab device** (invalid traffic) **or before consent**: `consentService` is the only caller of `mobileAds().initialize()`, never for a subscriber.
- **A sensitive audience (health) gets non-personalized ads only**: `AD_NON_PERSONALIZED_ONLY`, an `apps/mobile/firebase.json` turning off Analytics ad-personalization and adid collection, and the privacy policy rewritten.
- **An action is counted, then offered to one promo, in fixed order**: `recordAction()` → contextual paywall → interstitial → rating ask; the first that takes it ends the chain. Don't flip it.
- **Only a closed interstitial resets the cadence**. A banner mounts once per visit.
- **`openPaywall` is the single choke point** (resolves `false` for a subscriber, before onboarding ends and while the paywall is already up, so a double tap counts one `paywall_shown`), and shows it before awaiting its analytics, which a throw then never blocks.
- **The offer is data, not code**: plans, prices and trials come from `offerings.current`, the onboarding's from the offering RevenueCat serves to `ONBOARDING_PLACEMENT` when it has packages (`onboardingOffer`, else the current one); never hardcode a product id or a trial length. A trial is one only when `introPrice.price === 0`; an empty offer says so, never a disabled button.
- **A trial's timeline promises only what happens on its own** (`PaywallTrialTimeline`, in the paywall and the onboarding): its dates come from the plan's `introPrice` period (`trialEndsAt`), and its reminder step shows only where `trialReminderAt`, the rule the trial-end reminder is scheduled by, sets one, "if notifications are on".
- **Every buy button states its charge beside it** (`legalNote`): the paywall pins both, with the trust lines, at the bottom (`PaywallPurchaseFooter`), and puts them back under the plans past `UI_CONFIG.LARGE_TEXT_FONT_SCALE`, where a pinned footer would leave the plans no room. **No social proof the store can't back, no urgency it doesn't enforce** (a countdown over a fixed price).
- **A one-time purchase is offered when the subscription is turned down, never beside it** (unless `lifetimePlacement: 'inline'`).
- **The purchase's own answer is the answer**: no `ENTITLEMENT_PREMIUM` is `purchase_failed`. Failures are classified by code; only the unknown is a non-fatal.
- **Entitlement and prices are two independent calls**, never one `try` around `Promise.all`.
- **`usePremium()` changes only when what it holds does**: an unchanged offering keeps its identity (`isSameOffering`), as do an unchanged billing issue and trial (`isSameTrial`); `isLoadingPrices` rises only while no plan is loaded; the paywall's visibility is its own context (`usePaywallVisible()`). Otherwise every return to the app re-renders every reader.
- **A free trial is followed by one reminder, read from the store's own answer, never the offer**: `trial` (`usePremium()`) is the entitlement's `periodType` TRIAL with `willRenew`, and its two dates, `undefined` until the store answers (a launch that can't reach it cancels nothing). `TrialReminderHost` schedules it through `syncReminder` at `trialReminderAt` (2 days before the end of a trial of 5 days or more, 1 for 3 or 4, none below), and a trial cancelled, converted or ended cancels it. Without the grant, `NotifySheet` offers it once per trial, as the session's automatic interruption (`promoCoordinator`), with no paywall, sheet or dialog up; its tap opens Settings, where *Manage subscription* is (`NotificationTapHost`). A surface that names the reminder reads `trialReminderAt`, and says it depends on notifications.
- **`PRO_BENEFITS` names only limits the free tier enforces.** Interpolate a limit as `limit`, never `count`. A source that meets one maps to its key in `PAYWALL_FOCUS`: the paywall it opens says that limit in its hero (the benefit's `headlineI18nKey`) and lists it first.
- **The free tier is read through `freeTier()` only** (`services/freeTier.ts`), fixed at its first read of a launch from what `syncFreeTier` last stored in the encrypted instance: never `remoteTuning.activatedFreeTier()` elsewhere, nor at module scope, or the app states one figure and enforces another. A launch with nothing stored waits for its fetch and activates it, so an install's first session follows what is published unless the tier was already read. A free figure an app adds joins `FreeTier` (`constants/freeTier.ts`: default, bounds) and a `free_*` parameter.
- **`applyCustomerInfo` is the single place a CustomerInfo becomes the tier**; `unverifiedIsPremium()` only seeds it before the store answers or when it can't be reached; the grace period is Play's.

## App rating

- **Play forbids pre-filtering the review**: `requestNativeReview()` and Play's card are the whole ask.
- **One pure policy decides** (`evaluateReviewRequest`); ask where the app just delivered something, never inside a task.
- **`requestNativeReview()` for automatic flows only**; a tap calls `openStoreListing()`.
- **Only a card Play showed is an attempt** (the app left the foreground during the call; iOS can't tell, so every call counts there): an unseen one spends no cooldown, hands the session's interruption back and disarms the ask, which waits 7 days, doubling to 56 (`unseen_wait`), never retrying in the same session.
- **`softResetDays` must stay above `cooldownDays × backoffMultiplier^(requestCap − 1)`**, or the cap never binds: `remoteTuning.review()` falls back to the code's four values whenever a published set breaks it (`capBinds`).

## Brand and legal

- **Brand images come from `scripts/generate-brand-assets.py`**, never a hand-edited PNG.
- **`/privacy` and `/terms` are a contract with every installed build**: never renamed, translated or locale-prefixed; a domain move edits `constants/legal.ts` and `SITE.url` together.
- **Open-source notices are generated, never written** (`scripts/generate-licences.mjs`): never hand-edit `licences.generated.json` or drop its generation from a build. **A file the generator starts reading joins its `LIST_INPUTS`**: the release reuses the last list while their digest holds, checking only the bundle's packages against it. Vendored C/C++ sits in `third_party/<lib>/` with a `NOTICE.md` (`# Name`, `- Licence:`, `- URL:`).

## Layout and styling

- **One surface owns the bottom inset**: on a tab the floating tab bar (`useTabBarPadding()`, its clearance from `tabBarClearance`); a stack route adds `insets.bottom` itself; sheets add none.
- **A large screen gets a centred column (`UI_CONFIG.MAX_CONTENT_WIDTH`), never a second one**: `ScreenContainer`'s, or the onboarding's own, its progress row and pinned buttons inside, over the gradient `OnboardingScreen` draws on the whole window (a step draws no background of its own, or the window's sides stay bare); nothing in it is sized from the window width; never `Dimensions.get()` at module scope.
- **A rem is 15 dp** (`inlineRem: 15`); don't change it without a device check.
- **A style that can be a class is one** (else the size ignores the rem); px only for touch targets, borders and JS positions. **Never wrap an animated component in `cssInterop`.**
- **Read the colour scheme with `useThemedColor()`, never `settings.theme`** (it stores `'auto'`).
- **Colours are roles, never hues** (`constants/palette.js`): the brand scales and the `neutral` pairs (`screen`, `surface`, `fill`, `line`; text `ink`, `secondary`, `muted`; `control`, an unselected control's 3:1 outline; `faint`, a hint the eye may skip), drawn as `bg-surface-light dark:bg-surface-dark` or read as `useThemeColor().surface`. Never a Tailwind grey or a hex grey; translucent black and white (scrims, a wash over a gradient) stay. Text: brand 700+ in light, never 500; no text under 4.5:1 (`muted` never sits on `fill`).
- **Silent traps:** system bars through `AppSystemBars` (it writes both on every change and every return to the foreground), never `<StatusBar>`, whose cache skips a style it believes set; an Android `Modal` copies the status bar's appearance once, when it opens, so one over a surface the icons can't be read on sets the style a frame before it presents; state variants (`active:`) go on the `Pressable` itself; a `Pressable` never takes a `style` function; a horizontal `ScrollView` in a column takes `flexGrow: 0`; a `BlurView` needs `experimentalBlurMethod="dimezisBlurView"` and a react-native-screens `Screen` above it, which expo-blur finds by class name (R8 keeps that name, `app.config.js`): one beside the navigator draws the whole window, stack included, and leaves a pushed screen black, so it takes `"none"`; a view sized from its content's measurement ignores a report within a pixel of its height; no `KeyboardAvoidingView` in a `Modal` (`ModalDialog` pads itself).
- **Metro doesn't tree-shake**: run `pnpm --filter mobile analyze` around a dependency change; `date-fns` per function. With no inline requires in this SDK, an import in `app/_layout.tsx`, a provider, a root host or Home is evaluated at every launch: the onboarding is `require`d only while it shows.

## Accessibility

- **Every control states its role, name and state; nothing else is a stop.**
- **Nothing acts on a timer while a screen reader is on**; progress is announced each quarter, never per tick.
- **A toast with an action is two stops** (the alert, then its button), and with a screen reader on it never hides on its own: it offers Close (`showToast({ action })`).
- **No font-scale cap, ever** (no `maxFontSizeMultiplier`, no `allowFontScaling={false}`): heights around text are minimums, labels wrap.

## Internationalization

- **Feature work provides EN and FR only**; the other 18 in dedicated sessions, at key parity with `en.json` and one value per plural category. A string interpolating `count` is a plural. `common.*` alone may hold an unread key.
- **RTL mirrors the layout, never a transform** (flip travel by `I18nManager.isRTL`).
- **One register per language, whole app.** Formal: fr `vous`, ru, tr, id, hi, bn, ar, zh `您`, ja, ko. Informal: es, de, it, nl, pl, pt-BR, sv, vi.
- No "successfully", no "Please" before a recovery action, no "Are you sure you want to…"; errors in the user's terms; EN labels sentence case; ellipsis `…`.
- **Dashes follow the language**: em/en dashes only where a language uses them as ordinary punctuation (Russian, Polish, Chinese; spaced en dash in German, Dutch, Swedish). Everywhere else, code, comments, docs and commits included: a period, comma, colon or parentheses, never a spaced hyphen.
- **A string is written for its language and its screen the first time, never dashed off**: any key added or changed, in `en.json` or in any other language, is read where it will be shown and written as a native copywriter of that language would write it (its register, its UI conventions, the room the layout gives, one word per concept with the rest of the file, a value per plural category, the wording and dash rules of this file), never word for word from another language, so that no later pass has to correct it.
- **A translation reads as if a native copywriter wrote it for that screen**: one agent per language, each key read where it is shown; meaning, keys and placeholders never change, nor any element of a sentence about money, permissions or store policy; every change comes back with a back-translation.

## API (`apps/api`)

**The server decides who is premium** (`middleware/premium.ts`): RevenueCat not answering is `503`, never "no"; without its secret and project id every caller is premium.

## Web (`apps/web`)

Static export (README, *Website*); an app may reshape it freely, keeping `/privacy` and `/terms`.

- **`apps/web/public/_headers` and `apps/web/wrangler.jsonc` are the one copy of what the export can't carry** (headers, cache rules, clean URLs, the 404); **`lib/routes.ts` the only list of pages.** The site is a Cloudflare Worker's static assets (`<app-slug>-web`, named by `setup.sh`), deployed by Workers Builds from `main` (README, *Hosting*); never a `vercel.json` again (Vercel's Hobby plan paused every site of the account).
- **A file above `apps/web` the site starts reading joins the Workers Builds watch paths** (README, *Hosting*): a push touching none of them builds nothing.
- **The IndexNow key is the app's own** (`setup.sh` writes `public/<key>.txt`; the template ships none), and a submission never fails a deployment (the live site can be unreachable yet).
- **Figures and features are constants, never typed into copy** (`lib/facts.ts`, `lib/features.ts`).
- **The site never names a competitor, quotes a price or shows a rating; no `aggregateRating` or `offers` in JSON-LD.**
- **The privacy policy describes what the app does** and changes in the same commit as a new SDK, permission or data sent. The site sets no cookie and loads nothing third-party.
- **The site pins the mobile app's exact React** (`node-linker=hoisted`): no Tailwind v4.
- **The 404 is `app/global-not-found.tsx`** (`experimental.globalNotFound`): a `not-found.tsx` nests a second `<html>`.

## Known gaps: do not "fix" blindly

- `react-native-worklets` is 0.6.1 where SDK 54 expects 0.5.1, on purpose (`expo.install.exclude`).
- **`pnpm.overrides` patch within the major the parent asks for**; `tar` 7, `image-size` 1 and `decode-uri-component` 0.2 stay flagged on purpose (`tar` 8 breaks every prebuild): README, *Dependency advisories*.
- Shipped with no caller yet: `AppRatingModal`, `ConfirmDialog`, `useCappedByTier`, `useDebounce`, `OfflineBanner`, `exampleService`, `notificationService.openSystemSettings()`, `useRefocusEffect`. Remote push isn't wired.
- The committed licences list says `pending` for Android libraries until a local `build:aab`; never fill it by hand.
- No data migration ships: an app changing storage on a released build owes its users one.

## Testing

**No tests.** Do not write, suggest or run tests, nor add test files or testing libraries.

## Code style

- **Zero comments by default**, bar what the code can't say: a crash history, a security boundary, a store or legal constraint, a platform trap that breaks silently once "simplified".
- **Three layers**: `services/` (no React, `router` or `t()`, bar `channels.ts`), `hooks/` (orchestration), `app/` + `components/` (assembly). A pure decision is handed its state (`reviewPolicy.ts`).
- Functions with 2+ parameters take one object; atomic Zustand selectors.
- **A memo keys on content, never on the identity of an array callers build** (no inline `= []` default).
