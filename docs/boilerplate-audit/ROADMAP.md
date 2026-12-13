# Boilerplate audit: roadmap and working context

**This folder is scaffolding for the template itself, not for an app built from it. Delete
`docs/boilerplate-audit/` in any app derived from rn-starter.**

`rn-starter` was extracted from `all-currency-converter`. Three apps then grew from that
extraction: **all-currency-converter**, **deep-focus** and **bg-remover**, and each accumulated
generic improvements, components and hard-won rules that never flowed back. This folder holds the
audit of that gap and the plan to close it.

- `audit-items.json`: all 345 audited items, with the decision and current status of each.
- `audit-console.html`: the same data as a browsable page. Open it in a browser; it needs no server.
- This file: what has shipped, what is left, and the decisions a new session must not re-litigate.

---

## 1. Where things stand

| Lot | Subject | Commits | State |
|---|---|---|---|
| 1 | Correctness: grace period, rating, UMP consent, Test Lab, versionCode | 14 | **merged into `main`** |
| 2 | Build & release: signing, Gradle plugins, GitHub Actions | 6 | **merged into `main`** |
| 3 | The offer is data: offerings-driven paywall, price retry, restore outcomes | 3 | **merged into `main`** |
| 4 | Converter vestiges: dead code, dead keys, dead config | 15 | **merged into `main`** |
| 5 | Promo coordination and AdMob | 18 | **merged into `main`** |
| 6 | Rating by moments: one pure policy, the ask deferred to the user's return | 9 | **merged into `main`** |
| 7 | Subscription: encrypted entitlements, backup rules, FORCE_PRO, billing issue, failures by code, purchase surface | 14 | **merged into `main`** |
| 8 | Selling surfaces and onboarding: one benefit list, the offer through one hook, what a buy button charges stated beside it, steps by name, the back key | 18 | **merged into `main`** |
| 9 | UI library and layout: the sheet split and its drag lock, `ModalDialog` and the keyboard, settings rows, the wheel, RTL-safe sliders, the centred column, the back key and the stack reset for routes, limits applied on read, and the network layer held back from lot 4 wired in | 34 | **merged into `main`** |
| - | Off-audit fixes: the price spinner a failed configure left, `withRetry`'s status, the sheet's close labels, the push notifications the home screen sold, `PremiumGate`'s dead prop | 5 | **merged into `main`** |
| 10 | Notifications: the channel frozen and the sound settings it ignored dropped, the grant read off the OS, expo's record of asked permissions kept out of backups, a daily reminder scheduler that refuses out loud | 12 | **merged into `main`** |
| 11 | Plugins and Android build: the font filter's guard, RevenueCat's web SDK stubbed out, the permissions nothing uses blocked, the dead `privacy` block, why `android/` stays uncommitted, the changelog doctrine, the release documented, `setup.sh`'s sweep completed | 8 | **merged into `main`** |
| 12 | Assets, legal, api and monorepo: every brand image from one script, the legal links as constants, a static bilingual site with a privacy policy and terms written for the starter's SDKs, the entitlement checked on the server, the backend removable in one command, day one and `./gradlew clean` documented | 9 | **merged into `main`** |
| 13 | Documentation and conventions: the voice charter and the parity a translation owes, the traps that break without an error, the theme's stored intent, a bundle-size section over an `analyze` that runs, zero comments by default and three layers, a store-policy section, remembered settings, `PROJECT_CONTEXT.md`'s hooks and known gaps | 12 | **merged into `main`** |
| 14 | Ads: nothing offered that cannot be served, the rewarded section's gates, one rewarded ad per unit, the home banner, ad failures reported | 4 | **merged into `main`** |
| 15 | Session signals: friction, connectivity, the settle before the review card, the offline banner | 6 | **merged into `main`** |
| - | Off-audit, from app-factory's review of an app's design: a root stack over the tabs, 16 dp to the rem | 2 | **in review** |
| 16 | Accessibility: roles, states and labels on the UI library, the RTL banner held for a screen reader and placed off the onboarding's bottom inset, the tab bar and the buttons at the largest font, the toast as an alert, ported from noise-remover's pass | 3 | **merged into `main`** |
| - | Translation session: the 18 other languages at parity with `en.json`, key for key and per plural category, in the voice charter's register; 124 keys reused from noise-remover's reviewed files where the English is the same, 43 translated here | 4 | **merged into `main`** |
| 17 | Colour tokens and the onboarding: brand colours and the last gradients, the lazy onboarding, the welcome CTA's reserve, a showcase step | 1 | colour tokens **in review**, the onboarding planned (§3) |
| 18 | Primitives for a first caller, and the render path | - | planned (§3) |
| 19 | The Worker's recurring patterns: a KV cache, a cron, dead FCM tokens | - | deferred to the Firebase migration (§3) |
| 20 | Day one and the build: the Firebase example, `buildArchs`, `preb`, troubleshooting | - | planned (§3) |
| 21 | The offer's record and its prices: `docs/MONETIZATION.md`, the reference and plan documents, the price script | - | planned (§3) |
| 22 | The store listing: the listing's limits, release notes, and the open-source licences, shipped ahead as an in-app screen ported from noise-remover | 1 | the licences screen **in review**, the listing and release notes planned (§3) |

**Counts.** 345 items audited · 235 kept · 84 deferred ("later") · 26 dropped. Of the 235 kept,
**all 235 have shipped** (65 in lots 1-3, 29 in lot 4, 31 in lot 5, 6 in lot 6, 19 in lot 7, 16
in lot 8, 33 in lot 9, 5 in lot 10, 9 in lot 11, 9 in lot 12, 13 in lot 13) and **none remain**.
The three held back out of lot 4 (§4) closed with lot 9, so nothing was deferred at the end, and §3
says what comes after the audit. Of the 84 "later" items, 54 have shipped (twelve with lots 1-3,
three of them recorded only when the rest were scheduled, four with lot 14, five with lot 15, two
with lot 17's colour tokens, five with lot 16 and one, the licences screen, ahead of lot 22), 5 are
closed without shipping, and of the other 25, 22 are scheduled into lots 17-18 and 20-22 and 3
wait, with lot 19, for the Firebase migration (§3).

Lot 5's 28 include nine items the audit had filed twice, under lots 7, 8 and 13 as well; they
are marked shipped in all their copies, with a note naming the lot-5 item that covered them. One
"later" item (`ad-banner-reserved-height`) shipped with them, as eight did in lots 1-3.

Lot 6's six include two the audit had filed under other lots: `review-storage` (lot 9) and
`claude-rating-play-policy` (lot 13), whose last point needed lot 6. One "later" item,
`rating-storage-keys`, shipped with them, bar the `retryAfter` only the dormant sentiment path
would read.

Lot 7's 19 include nine the audit had filed under other lots: two under lot 8, one under lot 9,
three under lot 10, one under lot 11, two under lot 13, marked in every copy with a note naming
the lot-7 item that covered them. Six "later" items shipped with them (`entitlement-secure-storage`,
`ads-adfree-encrypted-store`, `subscription-provider-lecture-disque-par-rendu`, `env-force-pro`,
`cles-billing-issue`, `cles-settings-generiques`). Two items it touched stay open, each with a note
saying what is left: `exit-intent-entitlement-keyed` (lot 8, the sheet's copy) and
`claude-storage-security` (lot 13, the rule on remembered settings). Checking the lot also found
two items that had shipped unrecorded: `analytics-has-trial-offer` with lots 1-3,
`adfree-stacking-cap` with lot 5 (c59f846), now counted there, which is why those two figures
moved by one.

Lot 8's 16 include three the audit had filed under other lots: `onboarding-store-trim` (lot 9),
`analytics-step-name` (lot 10) and `paywall-cles-offre` (lot 13), marked in every copy with a note
naming what covered them. Seven "later" items shipped with them: `paywall-analytics-service` and
`use-paywall-plans-hook` (the lot-7 copies), `premiumgate-blur`, `analytics-paywall-helper`,
`onboarding-offer-driven-copy`, `onboarding-pro-benefits-single-list`, `onboarding-gradient-tokens`.
Four items it touched stay open, each with a note saying what is left: `hook-hardware-back` (lot 9,
the route-scoped hook), `claude-navigation-back` (lot 13, resetting the stack when a flow ends),
`gradients-tokens` (lot 13, two files still literal) and `brand-color-tokens` (later, the literal
violets and greens).

Lot 9's 33 include the three held back out of lot 4, the network layer: `util-retry-dedupe`,
`doc-keep-network-api-utils`, and `drop-netinfo-from-entitlement`, closed with its deletion decided
against (§4), and seven the audit had filed under lot 13: `datefns-imports-par-fonction`,
`datefns-locale-map-hoist`, `themedtext-lineheight-derive`, `claude-caps-on-read`,
`claude-large-screens`, `claude-safe-area-contract` and `claude-navigation-back`, each marked in
every copy with a note naming what covered it. Seven "later" items shipped with them:
`sheet-usesheetsnap`, `use-responsive-layout`, `hook-keyboard-height`, `util-date-locale-cache` and
`claude-persist-rehydrate` (copies of lot-9 items), `modal-self-cap-large-screen` (the paywall caps
itself) and `pro-badge-component`. One lot-9 item had shipped unrecorded: `hook-ad-visible` is
lot 5's `useAdPlacementActive` (29d7640), and is counted there now, which is why lot 5's figure
moved by one. Three lot-13 items it touched stay open, each with a note saying what is left:
`claude-nativewind-footguns` (three of its four traps), `claude-android-modal-keyboard` (the
measured-height echo) and `claude-bundle-size` (the Metro stub and the `analyze` discipline).

Three lot-13 items had shipped unrecorded, found when the remaining lots were planned against the
code: `claude-build-release` and `claude-ci-release` with lot 2's plugins and workflow (5f72702,
79cc993), bar the first one's `./gradlew clean` rule, which stays with `doc-gradlew-clean-interdit`,
and `claude-ads-consent`, whose rule came with lot 1's consent gate and whose show-time re-read with
lot 5 (0d989e4). They are counted there now, which is why those two figures moved.

Lot 10's five include one the audit had filed under lot 13, `claude-notification-permission`: its
rules went into CLAUDE.md with the code they describe. One item shipped otherwise than proposed:
`notif-channel-immutable`, whose delete-and-recreate changes nothing on Android (§11): the channel
is frozen and the two settings it ignored are gone. No "later" item shipped with them;
`notif-channels-table` stays later, since one channel needs no table. The lot's onboarding step did
not ship either, by decision (§4). The branch also carries two commits outside the audit:
`pnpm lint` had been red on `main` since 5542d78, and the CHANGELOG still listed the onboarding's
old third step.

Lot 11's nine are its eight and one the audit had filed under lot 13, `config-privacy-block`, the
same block as `privacy-block-removal`. One "later" item shipped with them,
`gitignore-modules-and-play-key` (lot 12), bar its `service-account.json` rule, declined (§12). Two
lot-13 items it touched stay open, each with a note saying what is left: `claude-play-policy` (its
permissions point shipped with `blockedPermissions`) and `claude-bundle-size` (the `analyze`
discipline). Two items shipped otherwise than proposed: the release documentation is a README
section rather than a new file, and `setup.sh` copies no `keystore.properties` (§12).

Lot 12's nine are its own. One "later" item shipped with them, `claude-legal-urls-contract` (lot
13), which the CLAUDE.md paragraph on the legal links covers. Three "later" items it touched stay
open, each with a note saying what is left: `readme-troubleshooting` (its `./gradlew clean` point
shipped), `turbo-web-outputs-env` (the Next.js outputs shipped) and `root-scripts-preb` (`dev:web`
and `build:web` shipped). Five items shipped otherwise than proposed, each note saying how: the site
carries three pages, not seven; the backend's removal takes the app's network layer with it (§13);
the entitlement check is one middleware, with no `memo` and a KV binding declared without an id;
the brand script sits in the root `scripts/` and sizes the splash for Android's circle; and the
About row stays, opening the site, rather than giving way to the name-and-version line alone. The
branch also carries one commit outside the audit: the iOS prebuild had never been able to find
`GoogleService-Info.plist`. One of its commits, `03eba63` (the legal content), carries the owner's
identity rather than Claude's (§2) and a subject longer than the convention; it was already on the
pushed branch when the second session began, and was left as it is rather than rewritten.

Lot 13's thirteen are its own. One "later" item shipped with them, `tabbar-blur-cout-documente`,
which the Styling paragraph on `BlurView` covers. Three it touched stay open, each with a note saying
what is left: `readme-troubleshooting` (its `analyze` line shipped; the Troubleshooting section
remains), and `onboarding-transition-view-drop-moti` and `moti-chemin-de-boot` (Moti's cost is
measured and written down; the starter keeps Moti, §4). One "later" item had shipped unrecorded:
`release-workflow-android` is lot 2's pipeline (79cc993, 0b311c8), counted there now. Two items shipped otherwise than proposed: the comment
rule carries no one-line cap (§4), and `project-context-structure`'s Known gaps are the starter's
current ones, its proposed examples having gone stale (§14). The branch also carries one commit
outside the audit: Settings' Pro banner sold "Premium features · Priority support", neither of which
exists (§14).

The off-audit fixes are the five things §8 to §10 found along the way and left out, bar the
onboarding's large-screen cap (a design pass, ported later from noise-remover, §4) and bg-remover's
`slotOf` (another repository). §8 blamed Expo Go for the configure that throws:
react-native-purchases 10 runs in browser mode there (`shouldUseBrowserMode`), so what reaches that
catch is a build without the native module, or a key that is not a string. Whoever stubs
`@revenuecat/purchases-js-hybrid-mappings` in lot 11 should know that browser mode is what the stub
removes, harmless while MMKV, Firebase and AdMob already keep the app out of Expo Go.

The 84 "later" items were judged useful but never blocking. Until 2026-09-26 none was scheduled;
the 42 then open became planned work, lots 14 to 22 (lot 19's three deferred to the Firebase
migration), each carrying its lot in `plannedLot` and a note saying what verification found left
of it (§3), or, once shipped, how it shipped. The audit's judgement stays as it was: their
`decision` is still `later`.

---

## 2. How this work is run

These conventions come from the user and from the three CLAUDE.md files. They are not preferences.

- **One commit per subject.** A lot is a theme, not a commit. Lot 4 produced 15.
- **No tests.** Do not write, suggest or run them. `pnpm typecheck` and `pnpm lint` are the gate,
  and both must be green before every commit.
- **i18n is EN and FR only.** A change that touches keys provides those two. Mass translation of
  the other 18 languages happens in its own session, never alongside feature work. *Deleting* a
  key is not translating: it is removed from all 20 files at once.
- **Living documentation.** `CLAUDE.md` is updated in the
  same commit as the code they describe, surgically.
- **Commit author is `Claude <noreply@anthropic.com>`**, matching lots 1-3 already in `main`. One
  commit breaks it, `03eba63` in lot 12 (§1).
- **Verify, then refute.** Each lot is investigated by a workflow of two stages: one agent per
  family of items establishes the facts and writes a plan, then a second, adversarial agent tries
  to find the reference it missed. On lot 4 that second stage returned two fatal verdicts and six
  corrections (see §5). Run it on Sonnet with `effort: 'high'`, and group items into families of
  related files rather than one agent per item: a grouped agent catches the cross-references an
  isolated one cannot see, and costs a third as much.

### Pushing

Pushes to `SoroMoise/rn-starter` work from this environment since lot 5: a lot is pushed to its
`claude/*` branch, opened as a pull request, reviewed, fixed and merged, bar lot 12, merged with no
review (§13). Lots 1-4 predate that: the session identity had no write access then, so they were
handed over as git bundles and merged by hand, which is why the remote long carried a stale
`claude/rn-starter-boilerplate-improvements-nst9w1` at `0b311c8`, since deleted. The real gap is
always `git rev-list --count origin/main..HEAD`.

---

## 3. After the audit

Every kept item has shipped. What is left is the "later" items, scheduled below into lots 17 and 18
and 20 to 22 (lots 14, 15 and 16 have shipped, §1; lot 19 waits for the Firebase migration), and
one translation session, which is next.

### The "later" items, scheduled

Scheduled on 2026-09-26. Of the 84, 34 had shipped with lots 1-13 and 50 were open. Each open item
was checked against the code before it was given a lot, and eight left the list that way:

- **Three had shipped unrecorded**, all with lots 1-3, and are counted there now:
  `expo-nav-bar-blur-versions` (d38a0a0 pinned both packages to the SDK 54 line),
  `analytics-restore-outcome` (8886c68, lot 3's three restore outcomes) and
  `crashlytics-context-source` (its two `reason` calls left with lot 1's rating rewrite, 5247058;
  every `recordError` passes `source`).
- **Five are closed without shipping** (`status: 'closed'`, a note saying why):
  `telemetry-effects-ras` is itself the finding and has nothing to ship; `a11y-namespace`'s key and
  button left with lot 4; `turbo-web-outputs-env`'s remaining mobile half keys nothing, since no
  Turborepo task builds the app: Gradle does, outside Turbo's cache; and
  `onboarding-transition-view-drop-moti` and `moti-chemin-de-boot` would re-open "Moti stays,
  measured" (§4).

The other 42 make 36 subjects: six are copies the audit filed twice, carried in the lot of the item
that covers them. The order puts first what a user or the AdMob account meets, then what a derived
app builds on, then documentation and store tooling; nothing in a later lot is a prerequisite of an
earlier one. Each lot still runs as §2 and §19 say: verify, then refute, before anything ships,
and the notes below are where that verification starts, not its result.

| Lot | Subject | Items | i18n |
|---|---|---|---|
| 14 | Ads: nothing offered that cannot be served (shipped, §1, §15) | `ads-rewarded-button-gates`, `ads-rewarded-multi-placement`, `banniere-absente-ecran-accueil`, `ads-crashlytics-instead-of-console` | none |
| 15 | Session signals: friction, connectivity, settle (shipped, §1, §16) | `session-signals-friction` (+ `rating-friction-signal`), `rating-settle-delay`, `rating-offline-guard`, `offline-banner` | none (`common.offline` exists) |
| 16 | Accessibility (shipped, §1, §18) | `a11y-pass-ui` (+ `rtl-banner-a11y`, `rtlbanner-a11y`, `languagepicker-a11y`), `rtl-banner-offset-tabbar` | four keys, EN and FR |
| 17 | Colour tokens and the onboarding (the colour tokens shipped, §1, §17) | `brand-color-tokens` and `gradients-tokens` (shipped), `onboarding-lazy-suspense`, `onboarding-footer-inset` (+ `hook-onboarding-footer-inset` and its lot-9 copy), `onboarding-feature-step` | none |
| 18 | Primitives for a first caller, and the render path | `reveal`, `skeleton-primitive`, `hooks-react-primitives`, `util-intl-cache`, `list-windowing-constants`, `hints-storage-domain`, `notif-channels-table`, `claude-render-path` | none |
| 19 | The Worker's recurring patterns (deferred to the Firebase migration) | `api-kv-cache-helper`, `api-cron-scheduled`, `api-fcm-dead-token` | none |
| 20 | Day one and the build | `google-services-example`, `buildarchs-two-abis`, `root-scripts-preb`, `readme-troubleshooting` | none |
| 21 | The offer's record and its prices | `doc-monetization-template`, `doc-living-documentation`, `play-price-sync` | none |
| 22 | The store listing (the licences shipped ahead, §1) | `aso-store-listing`, `play-release-notes-template`, `licenses-registry` (shipped) | `settings.openSourceLicences` and `licences.*`, EN and FR, waiting for a translation session |

**A helper with no caller is judged, not assumed.** Lot 18 holds most of them, but lot 15's
`sessionSignals`, lot 17's `FeatureStep` and lot 19's cron raise the same question, and the
decisions already taken answer it both ways: the persist flush is documented rather than shipped as
a helper nobody calls (§4), while `OnboardingStepLayout` and the notification ask (§4) and
`useCappedByTier` (CLAUDE.md, Known gaps) ship ready with no caller. The line they draw: a helper
ships when it carries a trap its first caller would otherwise meet, and CLAUDE.md names it as the
integration point; a rule that needs no code is written down instead; and nothing ships that a user
of a derived app would see on day one. An item that fails the line is closed with its rule written
down, not shipped anyway.

**The translation session ran on 2026-10-03, with lot 16** (§1). Each of the 18 other languages
lacked 76 of `en.json`'s 167 keys and kept lot 13's old wording on part of the 91 it held; `id.json`
and the two `zh-*` files mixed registers. The session reused noise-remover's files, reviewed in its
own translation session a day earlier, for every key whose English is the same (124 of 167, the app
name swapped back), translated the 43 the starter alone has (the demo home screen, the premium
step and the exit sheet, the errors) in the voice charter's register, and checked the result by
script: key for key against `en.json`, `rtlRestart.message` in every plural form of `ar`, `ru` and
`pl`, placeholders and line breaks preserved, no `你` and no `kamu` left. Nothing was heard on a
device. The licences screen, shipped ahead of lot 22, added `settings.openSourceLicences` and the
`licences.*` keys in EN and FR only; they wait for the next session, as do the lifetime offer's
`paywall.lifetimeOffer.*` (d3539ef) and every key a feature adds in EN and FR from now on.

**Lot 17: Colour tokens and the onboarding.** The colour half shipped ahead of the lot (§1, §17):
the brand colours are `palette`'s three roles and every gradient is a token. `InitialLoadingScreen`,
the fallback the lazy import was to use, left with lot 4, so the lot writes a light one; with Moti
still reached from the home screen (§4), the gain is counted with `analyze` in modules evaluated at
launch, not in bytes. Only the welcome step keeps its CTA as an overlay (`insets.bottom + 16`, 58
high): the lot settles whether that CTA moves into the step, as `OnboardingStepLayout`'s steps carry
theirs (and the reserve hook has no reader), or the hook ships for the overlay, checked at the
largest font scale either way. `FeatureStep`'s kicker colours read the role scales.

**Lot 18: Primitives for a first caller, and the render path.** All but one are shapes the starter
would ship without a caller (lot 10 left the channel table "later" for exactly that reason), so
this lot is where the line above is drawn, one item at a time. `util-intl-cache` is the exception:
`utils/time.ts` builds a formatter per call in three functions and `utils/pricing.ts` one per price.
`Reveal` and `useMeasuredHeight` size themselves from their own content, so they are the first
components that owe CLAUDE.md's one-pixel echo guard (Layout and styling). Of `claude-render-path`'s five
rules, the memo one shipped with lot 13 (Code Style) and the banner's unmount on blur covers part of
the fifth; the windowing preset is the fourth rule's constant.

**Lot 19: The Worker's recurring patterns, deferred to the Firebase migration.** The user deferred
it on 2026-09-26: the Worker is leaving, and a scheduled function, dead-token cleanup and a cache
will be rebuilt natively on Firebase rather than written for a backend on its way out. Its three
items keep `plannedLot: 19` with `status: deferred`, and the migration session picks them up: the
KV cache and the entitlement check it serves, the cron, FCM's dead tokens.

**Lot 20: Day one and the build.** The Firebase example still carries plausible values and no
instructions; `setup.sh` rewrites its `package_name`, and the new shape must stay sweepable.
`buildArchs` stays off (an emulator is x86_64) and becomes a release decision written in CLAUDE.md
(Build & Release) and the README, not a commented block in `app.config.js`. The root has `dev:web`
and `build:web` but no `preb`. The README's Troubleshooting section is all that is left of its item.

**Lot 21: The offer's record and its prices.** Most of what the monetization template proposed as
the code contract is CLAUDE.md's Monetization section now (lots 3, 7 and 8), and nothing lives in
two places. What is left is the record an app fills in (prices, plans, what was rejected and why),
the Play Console, App Store Connect and RevenueCat checklists, and the commercial traps: a lifetime
priced under about 2.5 times the annual, dropping the monthly anchor, an A/B test without the users
to read it. Living Documentation gains the general rule for a reference document, which
`docs/MONETIZATION.md` joins beside `ADS.md`, and the rule for a plan document. The price script is
all-currency-converter's version, in the root `scripts/` beside the brand script, dry-run by default,
reading the price matrix the record decides.

**Lot 22: The store listing.** Nothing in the starter says what a Play listing takes: the limits
(30, 80 and 4,000 characters) and the twenty listings that twenty languages imply. Release notes are
written in the Play Console (CHANGELOG, lot 11) and the workflow uploads none, so the template is a
paste-ready reference (Play's locale codes in one order), not an `artifacts/` folder nobody reads.
The licences registry shipped ahead of the lot, otherwise than this plan proposed: an in-app screen
ported from noise-remover, `app/licences.tsx` opened from Settings, over a list that
`scripts/generate-licences.mjs` writes from what the build holds: the bundle's source map, the
autolinked packages, the C/C++ React Native and MMKV compile in, vendored `third_party/` libraries,
embedded fonts and, with `--android`, Gradle's release classpath, and that `build:aab` and
`build:install` regenerate, as does the release workflow once a file it is generated from changes
(CLAUDE.md, Brand and legal). There is no `apps/web`
page and no `/licenses` path contract: a page on the site would hand an old build a list it does not
match, and a list kept by hand lies without failing. Hono, the Worker's, is not in the bundle and
never enters it.

---

## 4. Decisions already taken: do not re-open

**The site is hosted on Cloudflare Workers, never Vercel.** Since 2026-12-13, the user's decision:
the template ships `apps/web/wrangler.jsonc` and `apps/web/public/_headers`, and `setup.sh` names
the Worker `<app-slug>-web` and writes the IndexNow key's `noindex` rule. Vercel's Hobby plan
forbids a site promoting an app that earns from ads or subscriptions, and paused every deployment
of the account on 2026-11-24; every app moved by hand (README, *Hosting*), and Recipe Binder, the
first app bootstrapped after, had to move again. The settings of Workers Builds are in README,
*Hosting*.

**Keep Continuous Native Generation.** `android/` and `ios/` stay uncommitted. bg-remover commits
`android/` (45 files, 2.3 MB, touched by 12 of its last 60 commits) and pays for it: it must
`prebuild --clean` and restore the tree in CI. A committed `android/` would also bake
the app's identity into 7 of its ~50 files, two of them under a package path, that `setup.sh` would
then have to sweep and move, counted on a fresh prebuild in lot 11; the "~45 files" first written
here was the size of bg-remover's whole tree.

**The HTTP layer stays while `apps/api` ships.** Lot 4's audit contained two contradictory
families: one wanted `utils/retry.ts`, `utils/apiErrors.ts` and `hooks/useNetworkStatus.ts`
deleted as dead; the other wanted them kept and wired. They are kept. They are not converter
vestiges: they are generic infrastructure for a backend this repo ships, wired in lot 9:
`onlineManager` reads the NetInfo subscription, so `refetchOnReconnect` is no longer inert in
React Native, and `exampleService` calls `/example` through `withRetry` and the one axios client.
An app without a backend removes all of it together, with `scripts/remove-api.sh` (below, and
CLAUDE.md, Data fetching), all but connectivity: since 2026-09-26, the user's decision,
`@react-native-community/netinfo` and `useNetworkStatus` are the app's own, for lot 15's offline
guard on the rating ask and its offline banner as much as for the query client, and they stay when
the script takes the rest.

**`withRetry` is for calls made outside a query.** A `queryFn` calls the client directly: the
query client retries on its own, and a `withRetry` inside it would multiply the attempts.

**A position that slides along a row is logical, and only its travel flips in RTL.** Never
bg-remover's `slotOf` over a physical `left: 0`: React Native swaps `left` and `right` in RTL by
default, so that anchor starts on the right (§10).

**The column caps content, not chrome.** `ScreenContainer`'s column holds what a screen draws; the
tab bar and the bottom sheets span the window, and a native modal with content of its own caps
itself (`PaywallModal`, `ModalDialog`). The onboarding, ported from noise-remover, caps its own
column the same way; its progress row, back button and pinned buttons belong to the step under
them and sit inside. `OnboardingScreen` draws the gradient on the whole window behind it, and a
step draws no background of its own, which in a column would leave the window's sides bare. Its
pager clips at the column, or the neighbour steps it mounts ahead would show beside it, so a swipe
in a tablet's margins does nothing.

**The persist flush is documented, not shipped as a helper.** No starter store has a `merge` that
changes what was on disk; a helper would have no caller, and the four lines are in CLAUDE.md.

**`common.*` keeps keys with no reader.** It is UI vocabulary (*Cancel*, *Save*, *Retry*) already
translated into all twenty languages. Deleting it would bill the next app a translation session for
words it certainly needs. This is the one namespace exempt from "a key with no reader is dead";
the rule is written into CLAUDE.md so the next sweep does not read it as an oversight.

**`aps-environment` stays declared in `app.config.js`.** `expo-notifications` writes that
entitlement unconditionally from its iOS plugin, whatever `mode` says and even with
`ios.entitlements` removed: `mode` merely defaults to `'development'`. Removing the block would
hide the entitlement without removing it. Making it actually disappear needs a dedicated config
plugin running after `expo-notifications` and calling `withEntitlementsPlist`; that is a real
option, not yet taken.

**Product strategy was dropped, mechanism was kept.** The 26 dropped items are mostly one app's
commercial choices rather than reusable machinery: `SoftAskCard`, `LifetimeOfferCard`, pitch
families keyed by source, per-feature rewarded unlocks, the two-tier interstitial cadence, Google
Drive backup, coach-marks. A boilerplate ships the coordinator, not the campaign.

**Only the entitlement store stays out of backups, of what the app itself writes.** bg-remover
takes the whole of `mmkv/` out of cloud backup, and the audit's lot-13 storage item proposed writing
that down as the rule. It is that app's product choice: a photo library a day-stale snapshot
resurrected. Here the main instance holds preferences, the onboarding, the review and paywall
spacing, which a reinstall should keep; excluding more is a decision an app takes for itself, and
CLAUDE.md says so. The one other exclusion, since lot 10, holds no user data: expo-modules-core's
record of the permissions it asked for on the device, which restored elsewhere reads as a permanent
denial (§11).

**The starter ships no data migration.** It has no installs. Lot 4 left AsyncStorage's
`migration.ts` behind for that reason (`pas-de-migration-asyncstorage`), lot 6 the old `@rating_*`
counters (`rating-no-legacy-migration`), lot 7 the plaintext entitlement keys; each time the doc says
what an app porting the change onto a released build owes its users instead.

**The onboarding sells the default plan; choosing a plan is the paywall's job.** The audit had two
items on the premium step: bg-remover's, which lists every plan like its paywall, and deep-focus's,
one CTA over the offering's default plan with the trial frieze. The step keeps the second and
shares everything else with the paywall: `usePaywallPlans`, the perks, the trial's timeline, the
trust lines, the legal note, the links, so it cannot describe the plan differently.

**`PRO_BENEFITS` names only what the starter gates, which is its ads.** Every other line the two old
lists sold (reminders, priority support, push notifications, "every premium feature", a widget)
had nothing behind it, and a benefit written into the template is one every derived app ships on
day one. An app adds a benefit in the change that adds its gate, with the headline the paywall
leads with when a source that meets that gate opens it (`PAYWALL_FOCUS`).

**No example onboarding step ships.** `OnboardingStepLayout` has no caller until an app adds a step
(an app's notification ask is the natural first one): a demo step would be a screen every app
shows on day one, asking nothing.

**The starter asks for no permission and schedules nothing; the notification plumbing stays for the
apps built on it.** Decided on 2026-09-26, against the lot-10 plan to make an onboarding step the
first caller of the ask. The starter sends no notification, so a step asking for the permission
would be the demo step above. But removing `POST_NOTIFICATIONS` would leave a derived app failing
without knowing why (on Android 13+ a notification from an app that never asked is dropped with no
error), when the fix is only ever the ask. So the permission stays declared, the ask and the grant's
readback ship as ready helpers, and a missing grant is loud: the scheduler refuses, and says so.
`blockedPermissions` (lot 11) never lists `POST_NOTIFICATIONS`, nor `RECEIVE_BOOT_COMPLETED`,
which expo-notifications declares to re-arm scheduled triggers after a reboot.

**The one notification the starter sends is a reminder before a free trial ends (decided 2026-12-02,
amending the decision above).** Ported from Noise Remover, where it passed its device checks. A
trial is what every derived app sells, its end is a date the user must act on, and a paywall can
show the reminder as a step of its timeline only once something sends it (§9, the frieze). It
follows the rule above: the store's own answer says a trial is running (`periodType`, `willRenew`,
the entitlement's dates; never the offer), the scheduler never asks, and the ask is a sheet that
says what the reminder buys, once per trial, after the paywall has closed and only while Android
can still show its dialog. Everything else stays ready for the app's first feature; the channel is
created by the first scheduling, never at launch, so an app that schedules nothing lists none.

**Sound and vibration belong to the channel, not to a setting.** A channel's sound is frozen at
creation and survives a delete-and-recreate under the same id (§11), so an in-app toggle needs a new
channel id per change, the old one deleted and every trigger scheduled again. The starter offers
none: the user sets both per channel in the system settings. An app that wants the toggle takes on
that migration knowingly.

**The paywall keeps its illustration.** bg-remover's gradient `PaywallHero` was not ported; the
starter's hero is the converter's illustration with its currencies removed, drawn for the template.
Replacing it is a design decision, not a structural one.

**The site is a static export, and a storefront built for search and answer engines (decided
2026-11-21, overturning "only what the app links to").** The first site held home, privacy and terms
so a derived app would delete nothing on day one; each app then rebuilt a storefront by hand, and
Noise Remover and Deep Focus converged on the same skeleton. The starter now ships it: a route table
with one catch-all per locale, typed content blocks, features and figures as tables, one JSON-LD
graph per page, OG images, an RSS feed of guides, `llms.txt`, and example pages a derived app fills
or renames rather than deletes; every page is `noindex` until `SITE` holds no placeholder. Taken from
Noise Remover: the routing, the blocks, the graph, `llms-full.txt`, `vercel.json`. From Deep Focus:
the RSS feed, the crawler list, honest `lastmod`, the store referrer's locale, `turbo-ignore`, and
its language and theme switchers (Light, Dark, System). Left out: Deep Focus's MDX blog (a
dependency set beside the pinned React; guides are typed content instead) and launch prices (the
site quotes none). The skeleton is a mock-up to start from, not a frame: an app whose kind calls
for another site reshapes or replaces it without hesitating, keeping the paths contract, the
honesty rules and the SEO/GEO basics. English sits at the root
because bg-remover's `Accept-Language` redirect needs a server runtime. The open-source licences are
an in-app screen (`licenses-registry`, shipped ahead of lot 22), not a page of the site, and
`/licenses` is no part of the paths contract.

**The server's entitlement check lets everyone through until it is configured.** all-currency-converter's
choice, kept: a Worker deployed before its RevenueCat secret refuses no subscriber, at the price of
serving a free caller too. It says so in the logs, once per isolate, where the reference was silent.

**Removing the backend is a script of its own, and it takes the app's network layer with it.** Not a
`setup.sh` flag: a deletion only git can undo is its own decision, taken on a clean tree. And since
lot 9 wired `QueryProvider`, `withRetry` and NetInfo to `apps/api`, removing the Worker alone would
leave four packages and a provider serving nothing (five until NetInfo became the app's own, above).

**The onboarding does not emit `paywall_shown`.** bg-remover counts its onboarding offer as a paywall
impression. Here `paywall_count` rides on every `purchase_completed`, and the step and the exit
sheet already have their impressions (`onboarding_step_viewed`, `onboarding_exit_intent_shown`).

**Moti stays, measured.** It costs ~250 KB of the starter's 4.0 MB bundle for six entrance
animations: the case where all-currency-converter's Reanimated-only replacement pays. The starter
keeps it anyway: it is where convenience wins, and deep-focus and bg-remover use it beyond entrances.
CLAUDE.md (Layout and styling) asks for `analyze`, and `analyze` decides for an app.

**The comment rule has no one-line cap.** bg-remover caps even a justified comment at one line; here
the comments that qualify say what breaks: why the entitlement and the prices are two calls, why a
resolved purchase is not a granted one, and a cap would keep the claim and drop the reason.

**CLAUDE.md holds the rules, their reasons and a short map of what exists** (the separate
`PROJECT_CONTEXT.md` was folded into it). It stays in English.

**Settings ends on its version, not a card** (2026-12-07, at the owner's request, as Noise Remover
does). Lot 12's About row, a card with the app's name and version, gives way to one muted line under
the last card, `Version x.y.z` in tabular figures (`SettingsFooter`), which still opens the site:
the name is already the screen's and the launcher's, and a card for one line lengthened the page.

---

## 5. What adversarial verification caught on lot 4

Recorded because it is the argument for keeping that second stage, not a log.

- **`aps-environment` (fatal).** The plan removed the entitlement block with a comment announcing
  the app no longer declares APNs. Reading `node_modules/expo-notifications/plugin/build/withNotificationsIOS.js`
  showed the plugin sets it unconditionally. The commit would have shipped a false statement about
  the binary it produces.
- **`react-dom` (correction).** The plan announced the package's removal. Regenerating the lockfile
  showed it still resolved: `moti` depends on `framer-motion`, whose `react-dom` peer is not
  optional. Only the declaration left `apps/mobile/package.json`; the commit message says so.
- **`notificationSound` / `notificationVibration` (correction).** The audit item claimed six dead
  notification settings. Two are read at boot by `ensureNotificationChannels` and the foreground
  handler. An agent trusting the title would have broken both.
- **`bg-remover` as precedent (correction).** A proposed CLAUDE.md line cited two sibling apps as
  having removed their data-fetching layer. Only deep-focus did; bg-remover never had one. The
  fabricated precedent would have been baked into living documentation on day one.
- **README FCM lines (correction).** The plan corrected one FCM mention and missed two others that
  the same commit made false.

---

## 6. What verification caught on lot 5

Both stages found something the audit's proposals would have shipped. Stage 1 caught what the
proposals assumed about the library; stage 2 caught what stage 1's plan still left open.

- **A presentation Android never reports (stage 1, fatal to the audit's proposal).** The reference
  (bg-remover's `showInterstitialAd`, settling on `CLOSED`/`ERROR`) assumes one of the two always
  fires. In react-native-google-mobile-ads 15.8.3 the Android `FullScreenContentCallback` leaves
  `onAdFailedToShowFullScreenContent` unhandled: a failed presentation emits nothing, the promise
  hangs, and the coordinator's new visibility flag would have frozen every automatic promo for the
  session. Hence the `OPENED` timeout in `presentFullScreenAd`, cleared the moment the ad opens.
- **A timed-out instance is dead, not unloaded (stage 2, fatal to the plan).** The plan only marked
  it unloaded. The library keeps its own `_loaded` flag up until `CLOSED`/`ERROR` and ignores
  `load()` meanwhile, so one silent failure would have ended interstitials (and the ad-free reward)
  for the life of the process. The instance is replaced instead.
- **Google's sample app id silences the only warning (stage 2).** The config plugin warns only when
  the app id is `undefined`; a literal sample id keeps the template launchable but would let a
  release pair real units with Google's test app unnoticed. The release workflow now refuses it.
- **Lot 1's consent gate was half shipped (stage 1).** Marked done, it gated initialisation only;
  the show-time re-read the item asked for had never landed. It has now, for both formats.
- **A failed rewarded video is not a refusal (stage 1, confirmed by stage 2).** A boolean
  `showRewardedAd` filed failures under `dismissed` and sold the paywall to someone who had declined
  nothing; deep-focus, the proposal's reference, has the same conflation.
- **A choke point that refuses leaves dead buttons behind (stage 1).** The Home CTA was the one
  surface that did not hide its offer from a subscriber.
- **"ACC claims the budget before showing" was false (stage 2).** ACC's interstitial never touches
  the shared budget: it keeps its own one-per-session flag and only avoids overlapping other
  surfaces in time. One budget across ad, paywall and rating is deep-focus's model, chosen here on
  purpose.
- **bg-remover's ADS.md, emptied, would have stated falsehoods (stage 2).** Its encrypted storage,
  `/success` screen, inline banners and per-feature unlocks do not exist here; the starter's file
  was written from this code, keeping only the platform invariants word for word.

The code review on the pull request then found five more, all fixed before the merge, a third
stage worth keeping:

- an ad that opened after the deadline still owed something, a reward or a spent slot, and every
  listener was gone by then;
- a `show()` rejected without an `ERROR` left a dead instance in place, so every later action
  stopped at the ad;
- the interstitial's counter kept climbing through a session whose interruption was spent, so the
  next session opened on an ad;
- `setPremium(true)` left the preloaded instance retrying for a subscriber;
- the contextual impression was recorded before the choke point could still refuse.

Checking the new release gate also exposed a lot-2 bug: the workflow required `app.config.js`
before `pnpm install`, when loading it needs `@expo/config-plugins`: no release could have left.

---

## 7. What verification caught on lot 6

Four items in one family of files, so both stages ran in the session itself rather than as
sub-agents; the second one read ACC's host and bg-remover's policy against the starter's own
lifecycle, and that is where most of this came from.

- **A foreground on Android is not a return (stage 2, fatal to the audit's host).** React Native
  maps `onHostPause` to `background`, so every activity drawn over the app reports one: the
  interstitial, the rewarded video, the billing sheet, a permission dialog, Play's own card. ACC's
  host raises the armed ask on any change to `active`. The rewarded video spends no budget and
  stamps no ad time, and the paywall closes itself once a purchase lands, so Play's card could
  have followed either 1.2 s later. A return now needs `RATING_ASK_MIN_AWAY_MS` (5 min) away.
- **Traced refusals and a flag kept until launch do not mix (stage 2).** ACC disarms only on a
  launch, which costs nothing while its refusals are silent. Traced, the flag would log one
  `rating_ask_suppressed` at every return for as long as a cooldown lasts, up to 126 days. Stage
  2's answer, one evaluation per arming, went a step too far; the review corrected it (below).
- **The host's first check raced the session reset (stage 2).** ACC mounts the host in
  `SubscriptionProvider`, so it checks at launch, while `contextualPaywallService.resetSession()`
  waits for RevenueCat: on a slow network the ask spent the session's interruption and the reset
  handed it back, opening the session to a second one. The host mounts once the session has
  started.
- **bg-remover's base cooldown never applies (stage 1).** `cooldownDays × backoffMultiplier^n` is
  only read once a request exists, so n ≥ 1: `cooldownDays: 14` means 42 days, then 126. The
  invariant that keeps the cap binding is written on 126.
- **The old soft reset delayed what it meant to hasten (stage 1).** It rewound the count in the
  middle of an evaluation and stamped the prompt date, which restarted the 45-day spacing: "a
  prompt sooner" meant 45 more days. The policy now computes where a streak ends instead of
  writing it.
- **`weak_moment` cannot fire in bg-remover (stage 1).** Every moment there is strong. Here it is
  the list an app promotes a candidate into, once the refusal has measured it.
- **The rating's "first usage" was the first action (stage 1).** `RATING_FIRST_USAGE_DATE` was
  stamped at the first evaluation; the policy reads the install date.
- **The sentiment path was never wired (stage 1).** `markAsLater` and `markAsDeclinedForever` had
  no caller and nothing reads `SENTIMENT_GATE_ENABLED`, so CLAUDE.md no longer says flipping the
  flag brings anything back.
- **Deferring the ask removed a lot-5 rule's reason (stage 2).** A failed interstitial ended the
  chain so that no card would land seconds after it; with the ask deferred, only an ad the user
  saw takes the moment.
- **An item filed under another lot.** `review-storage`, which the plan for this lot named, sits
  under lot 9; `lot == 6` alone would have missed it (§19, step 3).

The branch was then reviewed before it was pushed (once by the session reading the whole diff,
once with the code-review skill) and each pass found what the stages had not:

- **The automatic ask sent the user to the store when Play's card could not come**: no Play app,
  or a flow that threw. Google's in-app review guide says an error in the flow must neither be
  reported to the user nor change the app's flow, and with the ask now raised at a launch it would
  have opened the Play Store, or a browser, seconds after the app did. A lots 1-3 decision, reversed
  in its own commit: a failure is traced, and a device with no card is refused before anything is
  spent.
- **The flag's own comment still said the sentiment path was wired** and that flipping it would
  bring the pre-prompt back, against the CLAUDE.md line this lot had just corrected.
- **A collision cleared the ask it only delayed.** One evaluation per arming was right for a
  cooldown and wrong for a collision: an interstitial that spent the session's interruption, then
  a return, cleared an ask the next launch would have made. Only a refusal that outlives the
  session clears the arm now (`refusalOutlivesSession`).
- **A warm return was judged on the install's age at session start.** The session context is a
  snapshot taken once, and an Android process can outlive its launch by days; three days in, a
  return still read as day zero. The install date and the session count are read when the ask is.
- **Google's consent form was invisible to the coordinator.** A launch is where a deferred ask
  falls due and where UMP collects consent again; the form is drawn inside the activity, so
  nothing kept Play's card off it. The form is now a `PromoSurface`, visibility only.
- **The living docs had drifted.** CLAUDE.md's provider tree lacked the host, and the one case
  where the rating goes before the paywall (an ask at a launch takes that session's interruption)
  was nowhere written down as the trade it is.

Declined, each with its reason on the record: migrating the old `@rating_*` counters (the starter
has no installs, `rating-no-legacy-migration`); an expiry on the arm (it stands for an engaged
user not yet asked, and the policy judges the moment it is raised at); stamping the rewarded video
as the last ad for `ad_collision` (it would also move the interstitial's own 90 s interval, an
ad-cadence change for a lot of its own).

The README also still documented `STORE_URL_*` variables that lots 1-3 had removed; it now says
where the store URLs come from.

---

## 8. What verification caught on lot 7

Both stages were launched as sub-agents on Sonnet, one per family (storage and backup, subscription
and funnel) and both died on the account's usage limit before reporting. They ran in the session
instead, against the SDKs' own sources: react-native-mmkv's C++ core in `node_modules`, and
RevenueCat's Android SDK checked out at its tag: purchases-android 10.2.0, the version
purchases-hybrid-common 18.1.0 pins under react-native-purchases 10.0.1.

- **A pending payment rejects; it never resolves (fatal to the audit's table).** `PostReceiptHelper`
  ends a PENDING purchase in `onError(PaymentPendingError)`. bg-remover's `FAILURE_BY_CODE`, the
  reference, files code 20 under `unknown`: a Crashlytics non-fatal and "Something went wrong" for a
  purchase the store has taken. Here it is `pending`: `purchase_pending`, and nothing shown.
- **The same fact refuted the living docs.** CLAUDE.md, the provider and `analyticsService` all said
  a deferred transaction resolves with no entitlement, and the provider traced that path as
  `purchase_pending`. A purchase that resolves without `ENTITLEMENT_PREMIUM` is a sale the dashboard
  never attached to it, or an entitlement id left at the template's `'premium'`: the user paid for
  nothing and the funnel called it pending. It is a `purchase_failed` with
  `error_code: 'entitlement_inactive'` now, and a non-fatal naming the entitlements that are active.
- **ITEM_ALREADY_OWNED is not a bug.** Play's code reaches the app as
  `PRODUCT_ALREADY_PURCHASED_ERROR` (`google/errors.kt`), which the reference also filed under
  `unknown`. It is `already_owned`, and the toast points at *Restore purchases*.
- **MMKV reads 16 bytes of the key and ignores the rest.** `AESCrypt` copies `min(length, 16)`, and
  react-native-mmkv only complains when an instance fails to open: bg-remover's 27-byte key is its
  first 16 characters. The starter's is exactly 16 bytes, and its comment says why.
- **Every Play subscriber read as `other` (not in the audit).** The store product of a subscription
  is `subId:basePlanId` (`GoogleStoreProduct`) while the entitlement reports the two apart, and
  `deriveActiveSubscription` compared the joined id with the bare one. Both spellings match now, as
  in deep-focus.
- **A forced tier could ship.** The release restores `.env` from `MOBILE_DOTENV`, so a `FORCE_PRO`
  left in the secret would give every user Pro, and a `FORCE_FREE` lock every subscriber out. The
  workflow refuses either, the way it refuses Google's sample AdMob app id; its grep was run
  against the step's script as extracted from the YAML.
- **What the encryption does not cover.** RevenueCat keeps its own CustomerInfo in the SDK's shared
  preferences (`DeviceCache`) and serves it offline by default (`CacheFetchPolicy.CACHED_OR_FETCHED`),
  so the app's copy only seeds the first frames and the launches the SDK has nothing cached for.
  CLAUDE.md says the lot closes the cheap attack on the app's copy, not on the SDK's.
- **The backup scope** is the entitlement store only (§4). A prebuild run in the session produced
  both rule files and both manifest attributes; neither Expo's template nor any library in
  `node_modules` sets either attribute, and bg-remover ships the same two over the same Firebase,
  AdMob and RevenueCat SDKs.
- **The premium step stranded a paying user.** Beyond the ref race the audit named, the effect
  watching the tier returned early on the premium step: a purchase from `PremiumValueStep` itself
  left the subscriber on the pitch, whose skip link then offered them the exit sheet's trial.

Reading the whole branch before the push (once in the session, once with the code-review skill)
found:

- `ADS.md` still filed `@ad_free_until` under "plain MMKV", and CLAUDE.md said the encrypted file
  "can no longer be pulled, edited into Pro and put back", which a key shipped in the bundle does
  not stop. Both corrected.
- The commit writing down the offline signal first misdescribed the sibling apps: they clear their
  cache on a verified "no entitlement" only while NetInfo reads online, which ignores an answer the
  store did give. Corrected before the push.
- The code-review skill's one finding, the missing plaintext-to-encrypted migration, is declined
  with its reason on the record (§4).

Declined as well: a per-app encryption key generated by `setup.sh` (the key is obfuscation whatever
its value, and one regenerated after a release would drop every offline cache); a toast for a
pending payment (the store's own flow has told the user); and hiding a billing-issue date already
past (the store's next answer clears it).

Found along the way and left out of this lot: when `purchaseService.initialize()` throws (Expo Go,
where the native module is missing), the provider returns before `loadOfferings` and
`isLoadingPrices` stays true, so the price notice spins for good (the retry of lots 1-3 covers a
failed fetch, not a failed configure); and `NOTIFICATION_PERMISSION_REQUESTED` rides the backups
(lot 10, above). Fixed on the way instead: `utils/trialOffer.ts`, dead since lot 3
while CLAUDE.md still cited it; a `PostPurchaseModal` PROJECT_CONTEXT.md credited the provider with;
and a README still promising a monthly and annual pair with a 7-day trial, and listing an
entitlement id and product ids among the env variables.

---

## 9. What verification caught on lot 8

Both stages ran in the session, as on lots 6 and 7, against the three apps' sources and expo-blur's
Android implementation in `node_modules`.

- **The frieze promised a reminder nothing sends (not in the audit).** Its middle row, "Day N ·
  Reminder before your trial ends", was derived from the store's trial length since lots 1-3, which
  is why the audit item read as half done. Nothing in the app schedules that reminder, nor in
  deep-focus, the reference, which carries the same row. It is gone; the frieze keeps unlock today
  and billing on the last day.
- **The onboarding sold with no price (not in the audit).** The premium step's CTA read "Start my
  7-day free trial" or "Unlock Pro", the exit sheet's "Yes, start my free trial", and neither
  surface named the price, the billing period, what the trial turns into, nor linked the terms and
  privacy policy. deep-focus has the same gap. Every button that buys now sits above the hook's
  legal note, and CLAUDE.md states it as a rule.
- **The paywall's own legal note ignored the trial.** For a trial plan it read "$29.99, renews
  automatically". It now names the trial and the period: "Free for 7 days, then $29.99/year."
- **Five of the six Pro benefits did not exist.** The audit framed the two lists as a
  consistency problem; checking each line against the code showed only "no ads" is enforced, and
  the Android-only line sold a widget the starter does not have. The comparison table's free side
  promised "Community support".
- **Seven days were promised in three more places.** The exit sheet (the audit's example), but also
  the home screen's CTA and its feature list. "Cancel in 1 tap" described no store's cancellation.
- **expo-blur samples the nearest screen, not the view below it.** Version 15 walks up to the
  nearest react-native-screens `Screen` and falls back to the activity's content view: a
  `PremiumGate` inside a native `Modal`, its own window, would blur the screen under the modal.
  The reference's comment said only that Android needs `experimentalBlurMethod`.
- **A helper the audit asked to retype had no caller.** `logOnboardingStepSkipped` and its event
  went instead: the flow has no step to skip, and one that grows a skip action adds the event with
  the name it already holds.
- **The ported layout carried two traps.** deep-focus tints the icon with `${iconColor}26`, a hex
  alpha suffix that breaks on anything but a six-digit hex, and couples the secondary label and
  handler only at runtime; the tint is an opacity layer and the pair is one `secondary` prop.

Reading the whole branch before the push found the README still describing a three-step flow
ending on a language picker, and the flow's arrows unmirrored in Arabic: the back chevron pointed
forward. Both fixed in their own commits; the code-review skill, run after them, found nothing
further.

Found along the way and left out of this lot: the home screen's feature list still says push
notifications ship with "FCM setup … and background tap handlers", false since lot 4 (lot 10 or
13); `PremiumGate` takes a `feature` prop it never reads; and deep-focus keeps the reminder row and
the priceless onboarding CTAs this lot removed here.

---

## 10. What verification caught on lot 9

Both stages ran in the session, as on lots 6 to 8, against the three apps' sources and the
libraries in `node_modules`: React Native 0.81's Android sources and Fabric's C++, zustand 5.0.8,
TanStack Query 5, react-native-google-mobile-ads 15.8.3.

- **`slotOf` is wrong under React Native's defaults (stage 1, fatal to the audit's proposal).**
  `I18nUtil.doLeftAndRightSwapInRTL` defaults to true on Android (iOS swaps too), and Fabric's
  `swapStyleLeftAndRight` turns `left` into `start` in RTL: bg-remover's physical `left: 0` anchor
  starts on the right, and its reversed index sends the indicator off the other end. The
  selector keeps its position logical and flips only its travel; `AppSwitch`'s knob, which had the
  same bare `translateX`, does the same. bg-remover's `DockRail` and `DockSegments` carry the
  pattern, left there, since it is another repository.
- **The drag-lock fix left a sheet where the finger did (stage 2).** bg-remover returns from
  `onEnd` while the lock is up: a sheet that moved before the content took the pan stayed
  displaced, and the fix depended on the lock still being up when the sheet's `onEnd` ran. The
  sheet now remembers that the content held the pan and springs back.
- **deep-focus's dialog had no gesture root (stage 1).** On Android a gesture inside a native modal
  is only recognised under a `GestureHandlerRootView` in that window: the toast the dialog hosts
  could not be swiped away. Its card was also a `Pressable`, which groups everything inside it into
  one accessibility node; a plain view stops the tap just as well, the backdrop being a sibling.
- **deep-focus's settings row announced every switch as a button (stage 1).** A `toggle` prop now
  draws the switch and carries its role and state.
- **The wheel's unit inset only worked in Arabic by accident (stage 1).** `paddingRight` landed on
  the unit's side because of the same left/right swap; it is `paddingEnd`.
- **all-currency-converter's toast comment was false here (stage 1).** Only the frontmost host
  renders a toast; the memo stands on the library's own advice, not on hidden viewports.
- **The line-height derivation is visible (stage 1).** Nine starter texts set a size from `style`;
  their lines moved, listed in the commit, as they already had in deep-focus.
- **`hook-ad-visible` had shipped with lot 5**, as `useAdPlacementActive`.
- **The query client read the app as always online (stage 1).** React Native has no `online`
  event and nothing fed `onlineManager`: retries burned through offline and `refetchOnReconnect`
  never fired. It also retried a 401 three times. `useNetworkStatus` had had no consumer since
  lots 1-3, and it tracked `offline_banner_shown` for a banner the starter does not have; the
  event is gone.
- **zustand's hydration writes only after a `migrate` (stage 1).** Read in `persistImpl`, which is
  what the documented flush rests on, with the reason its microtask is required: MMKV hydrates
  inside `create()`, before the store's binding exists.

Reading the whole branch before the push, then the code-review skill, found ten more, all fixed:

- **The centred column put the ad banner in a 600 dp box** while the anchored adaptive banner took
  the device's width: on a tablet it hung past its container, where Android delivers no touch.
  `AdBanner` passes the column's width now, and `ADS.md` states the invariant.
- **Restoring the theme's navigation bar on unmount broke two stacked forcing screens**: popping
  the top one handed the theme's style to the one still in front. Forced styles are stacked, as
  React Native stacks the status bar's.
- **`flex: 1` on the wheel overrode its height in a column**, collapsing it in a dialog or a sheet;
  `minHeight`/`maxHeight` hold it. `WHEEL_VISIBLE_ITEMS` was exported as 7 while short screens get
  5, and is private now; the wheel reads the sheet's pan from `modalSheet/contexts` directly.
- **NetInfo's unknown state read as offline** in the listener, harmless until it drove
  `onlineManager`, where it would pause every query on a connection that works.
- **A `leading-*` class lost to the derived line height**; it now wins.
- **A keyboard already up when a dialog opens was never counted**; the hook seeds from
  `Keyboard.metrics()`.
- **The docs said `/example` is called from the app**; nothing calls `exampleService` yet, and they
  say so. And a missing `BACKEND_URL` or `BACKEND_API_KEY` sent a relative request that
  `withRetry` retried as an outage; `getBackendClient()` throws by name first.

One review claim was checked and declined: that on a theme change `ThemeProvider`'s bars instance
runs after a screen's and overrides its forced style. It is `ThemeProvider`'s first child, so its
effect runs first.

Found along the way and left out of this lot: React Native reports the Android keyboard's height
above the navigation bar (`ReactRootView`: `ime.bottom − systemBars.bottom`) while an edge-to-edge
dialog window spans under it, so a dialog at its height cap can reach under the keyboard by up to a
navigation bar (not verifiable without a device); `withRetry` throws a new `Error` carrying only the
message, so a caller cannot read the status it gave up on; the onboarding is not capped on large
screens (it is since, §4); `ModalBottomSheet`'s close button has no accessibility label (the later
a11y pass); and bg-remover's `slotOf`, above.

---

## 11. What verification caught on lot 10

Both stages ran in the session, as on lots 6 to 9, against expo-notifications 0.32.17's Android
and iOS sources, expo-modules-core's `PermissionsService`, AOSP's `PreferencesHelper`, and the two
sibling apps that schedule notifications.

- **Delete-and-recreate changes nothing (fatal to the audit's proposal).**
  `PreferencesHelper.createNotificationChannel` un-deletes a channel re-created under its old id,
  with the settings it had, and on a channel that exists applies only the name, the description,
  a group where there was none and a lower importance while the user has not touched it, never the
  sound or the vibration. all-currency-converter's `recreateRateAlertsChannel`, the reference, has
  therefore never changed anything; its switches only reach the foreground handler. Left there,
  since it is another repository.
- **The two settings had no writer.** Nothing in the starter wrote `notificationSound` or
  `notificationVibration`. Making them work takes a new channel id per change, the old one deleted
  and every trigger scheduled again (a migration, not a setting), so they went, with
  `domains/userSettings.ts`, their only reader. `shouldPlaySound: false` would also have dropped the
  heads-up banner on Android, by expo's own documentation.
- **A trigger on a missing channel is not dropped (correction to deep-focus's comment).**
  expo-notifications sends it to its own fallback channel, "Miscellaneous" (`BaseNotificationBuilder`).
  Creating the channel before scheduling is still right, for that reason.
- **A reminder with no sound is silent on iOS (not in the audit).** `Records.swift` sets
  `content.sound` only when one is given, and deep-focus's reminders and session alerts carry none.
  The scheduler sets `'default'`; deep-focus is left as it is.
- **Android reports a never-asked notification permission as `denied`.** On API 33+,
  `NotificationPermissionsModule` answers `denied` whenever `areNotificationsEnabled()` is false,
  which it is before any ask; only `canAskAgain` differs. The scheduler cannot tell a wiring bug from
  a refusal, which is why a missing grant is a warning and a breadcrumb, never a non-fatal.
- **Removing the app's flag left expo's (not in the audit).** `PermissionsService` records every
  permission it asks for in the `expo.modules.permissions.asked` shared preferences, which Auto
  Backup carries by default; recorded but not granted, a permission reads as `denied` with
  `canAskAgain` taken from `shouldShowRequestPermissionRationale`, false where nothing was ever
  asked. On a restored phone every runtime permission would have sent the user to the settings
  instead of the dialog. The file is out of the backup rules.
- **Two overlapping syncs duplicated the reminders (not in the audit).** deep-focus's sync cancels,
  then schedules, with nothing ordering two calls; an effect firing twice cancels twice and
  schedules twice. The starter's calls are queued.
- **deep-focus's session-alert ask is guarded by the backed-up flag.** `requestSessionAlertPermission`
  asks only while `NOTIFICATION_PERMISSION_REQUESTED` is unset, on a restored phone, never. Left
  there.
- **An item filed under another lot.** `claude-notification-permission` sits under lot 13.

Found along the way and fixed in their own commits: `pnpm lint` had failed on `main` since 5542d78
left a line Prettier rejects, and the CHANGELOG still listed the onboarding's old third step.

Reading the whole branch, then the code-review skill on the pull request, found five more, all
fixed:

- **A native failure rejected into an effect that never waits.** The sync resolves `'failed'` with a
  non-fatal instead.
- **A time out of range left the group half scheduled.** expo validates a daily trigger one call at
  a time (`validateDateComponentsInTrigger`), after the group had been cancelled; every entry is
  checked first now.
- **iOS reports a provisional or ephemeral authorisation as `undetermined`.** The general status is
  `granted` for `UNAuthorizationStatusAuthorized` only; `isGranted` reads `ios.status` too.
- **The hook's reading could outlive a request.** One started before `request()` could land after it
  and put the old grant back, and a failed one was an unhandled rejection; readings take a ticket.
- **The docs let a regained grant go unsynced.** A sync without the grant empties the group, and the
  natural caller, an effect keyed on the list, never re-runs when the grant comes back; the effect
  depends on the grant too. The same paragraph credited `RECEIVE_BOOT_COMPLETED` with the re-arming
  after an update, which is `MY_PACKAGE_REPLACED`'s and needs no permission.

Declined, each with its reason on the record: fixed identifiers instead of the `data` marker
(`mapNotificationRequest` parses Android's `dataString` back into `data`, which deep-focus relies
on); creating the channel once instead of at each sync (an MMKV read and one native call, which also
keep its name in the current language); stripping the two dropped settings from what `persist`
holds (the starter has no installs, §4); a timeout on the queue (expo's native calls settle, and a
call timed out but still running would race the next sync, which is what the queue prevents).

---

## 12. What verification caught on lot 11

The first stage ran in the session, against the libraries in `node_modules`, two exports of the
Android bundle, a scratch prebuild with a debug manifest merge, and `setup.sh` run on a clone.

- **The reference's anchored suffix strips the multi-file families (fatal to the audit's proposal).**
  bg-remover keeps `_${family.toLowerCase()}.ttf`. FontAwesome5 and 6 load `FontAwesome5_Regular`,
  `_Solid` and `_Brands`, so keeping FontAwesome5 would have deleted all three. The suffixes are read
  off the package's own requires, one per file, and a name that is not a family is refused.
- **The block was skipped once present (not in the audit).** A prebuild without `--clean` re-runs the
  mod on the existing build.gradle, so a family added after the guard asked for it never reached the
  build: the guard would have asked, been obeyed, and the release would still have stripped the font.
  It is replaced at every prebuild.
- **The reference's guard counted what is not a family.** `import { createIconSet }`, a `build/` path
  or a type-only import would have refused the prebuild; only modules that require a font count.
- **Metro only bundles the fonts of the families imported.** The starter's 24 subpath imports put
  one font in the resources; the filter guards against an index import (all fifteen families, 4 MB)
  and against dependencies, which is why the guard is the half that matters.
- **The web SDK was the largest package in the bundle.** 743 KiB of 4.9 MB, ahead of reanimated and
  react-native; the stub takes the bundle to 4,172,648 bytes. Every access to it sits inside a
  browser-mode function, so `{ type: 'empty' }` replaces the stub file. The audit's ordering risk
  does not hold (NativeWind's resolver calls the one it found for everything but `global.css`, so
  either order works), and its claim that the starter keeps a web script is false; the web gate stays
  anyway.
- **expo-file-system declares the two storage permissions too.** Removing them from the template's
  manifest alone would have left them in the merge; `blockedPermissions` removes them from it.
  RECORD_AUDIO, which the audit listed, is declared by nothing here, and VIBRATE is expo-haptics'.
- **SDK 54 has no `privacy` field at all.** Only an unused enum is left in @expo/config.
- **The CNG item's figure was wrong** (§4), and the starter's own local module already needed the
  two ignore rules the item filed as future-proofing.
- **The publish action uploads no release notes**, so bg-remover's `artifacts/` folder would reach no
  one; the changelog says the notes are written in the Play Console.
- **The protected-branch advice cannot be followed.** all-currency-converter tells the reader to let
  `github-actions[bot]` bypass the protection; the GITHUB_TOKEN cannot go on a ruleset's bypass list.
  Its page also describes a push trigger the workflow does not have, names keystore keys the plugin
  does not read and omits GOOGLE_SERVICES_JSON. Neither source said the first build goes up by hand.
- **The bundle id already reached the publication**, through the workflow reading `app.config.js`
  (lot 2). What `setup.sh` missed was elsewhere: the Worker's name, which would have had a second app
  replace the template's Worker on a shared Cloudflare account, the Firebase example the README
  copies into place, and the root package name.

The second stage, a sub-agent reading the whole branch against the same sources, found three more,
all fixed:

- **A dynamic `import()` of a family was invisible to the guard.** Metro bundles it like any other,
  so the font would have been stripped with the guard silent. The call regex takes `import(` now.
- **A commented-out import counted as one**, and refused the prebuild over a family nothing draws.
  Comments are dropped before the scan.
- **`platform !== 'web'` is not "Android and iOS".** Metro's resolver treats the platform as nullable,
  and a request made without one would have lost the real SDK; the stub names the two platforms.

It also claimed that `blockedPermissions` strips `SYSTEM_ALERT_WINDOW` from the debug build too,
reading it as a library's permission; the debug merge measured in the first stage keeps it, from the
app's own `src/debug` manifest, so CLAUDE.md is unchanged. And it found `com.yourcompany.appenvironment`
in the local module's namespace and Kotlin package, left as it is: it is neither the name, the slug
nor the bundle id, nothing outside the APK's classes shows it, and renaming it would have `setup.sh`
move sources.

Declined, each with its reason on the record: copying `keystore.properties.example` into place (a
file with empty passwords would replace withAndroidSigning's failure naming the missing file with a
Gradle signing error that names neither); `service-account.json` in `.gitignore` (the key travels as
a secret, and an arbitrary file name guards nothing); a `RELEASE_ANDROID.md` of its own (CLAUDE.md
holds the mechanics, and a third copy is one more to keep in step).

---

## 13. What verification caught on lot 12

The lot ran over two sessions. The first shipped the brand assets, the legal links, the site and its
legal content; its commit messages record a first stage only. The second shipped the entitlement
check, the backend's removal and the two pieces of documentation, checking its own work in the
session against the libraries in `node_modules` (`@react-native-firebase/app`'s config plugins,
wrangler 4.76's source) and a local `wrangler dev`, then read the first session's commits against
the code before recording the lot.

**Less ran than on the lots before it.** No adversarial second stage is recorded for either
session's work, and the review did not run: nobody read the whole branch before the merge, the
code-review skill was never run on it, and the pull request was merged less than a minute after it
left draft. Lots 5 to 11 each record what reading the whole branch found, from two things to ten.
Nothing below comes from such a read, and whoever next touches these files reads them knowing that.

- **deep-focus's splash comment is wrong on SDK 54.** The splash is not padded so `contain` does not
  fill the screen: SDK 54 draws it at 200 dp on both platforms, and Android 12+ cuts it to a circle,
  which is the constraint the script and CLAUDE.md now state. The adaptive foreground sits at two
  thirds of the icon's mark, since a launcher shows the central 72 dp of the 108 dp layer.
- **The iOS prebuild could never succeed (not in the audit).** Nothing named
  `ios.googleServicesFile`, and `@react-native-firebase/app` refuses an iOS prebuild without it,
  whether the plist is there or not.
- **A constant only moves the risk to a placeholder that looks real.** Hence `setup.sh` asking for
  the site and the support address, and the release workflow refusing the template's.
- **A static export ignores `headers()`**, so bg-remover's security headers could not come along in
  `next.config.ts`; the README hands them to the host, with the clean URL every installed build opens.
- **The hoist decides the app's React.** Under `node-linker=hoisted`, Metro resolves the root's copy:
  deep-focus's site runs React 19.3 and Tailwind 4, and its app gets 19.1 and v3 only because the hoist
  happened to favour them. The site pins the app's React exactly and uses plain CSS; an Android export
  still bundles React 19.1.0.
- **The audit's removal was no longer mechanical.** "No import of `@repo/shared` on the mobile side,
  so the deletion cannot break the build" held when it was written; since lot 9, `QueryProvider`,
  `withRetry` and NetInfo serve `apps/api`, and four `error.*` keys are read only by them. The
  script takes all of it, and was run on a clone: typecheck and lint green, a second run changes
  nothing. It also found that `setup.sh` copied `.dev.vars.example` unconditionally under `set -e`,
  and would have failed once `apps/api` was gone.
- **A KV namespace needs no id any more (read in wrangler's source, not deployed).** wrangler 4.76
  creates one declared without an id at the first deploy and inherits it at the next
  (`provisionBindings`, `experimental-auto-create` defaulting to true), so the template declares its
  entitlement cache and should deploy with nothing created by hand. No deploy was run: the session
  had no Cloudflare account, and `wrangler dev` and `--dry-run` never provision.
- **v2 reports an entitlement by its internal id**, never the lookup key the app reads, so "any
  active entitlement is premium" is an assumption the code and CLAUDE.md now state, with the filter
  a second entitlement needs. The negative cache means a purchase can take a minute to reach a
  premium route; CLAUDE.md says so.
- **"`google-services.json` is required" is true of Android only.** `pnpm preb` prebuilds both
  platforms and the iOS plist has no example, so day one prebuilds with `preb:android`. Play only lets
  an app create subscriptions once a build using Play Billing is on a track, which puts the first hand
  upload before RevenueCat in the order of accounts.
- **The privacy policy was checked against the code**: no analytics user id is ever set, Crashlytics
  carries the language and the theme, RevenueCat runs on its anonymous id, and the entitlement copy is
  kept out of backups, as the policy says.

Found along the way and left out of this lot: every build opens `/privacy` and `/terms` in English,
whatever its language, though the site serves `/fr/privacy`: a static export cannot redirect on
`Accept-Language`, and the app choosing the French path for a French user is a change to the paths
contract, to be decided rather than slipped in.

---

## 14. What verification caught on lot 13

Both stages ran in the session, without agents: each item's facts against the code, the library
sources it describes (react-native-css-interop, expo-blur 15, React Native's `ScrollView`, i18next's
resolver, `Intl.PluralRules`) and a real bundle; then one adversarial read of the whole branch
before it was pushed.

- **`pnpm analyze` had never run on the starter (not in the audit).** It looked for
  `entry-*.js`, and `expo export` names the bundle after the entry file, `index.js` here: the export
  finished and the copy failed. Fixed, and run, which is where the figures below come from.
- **The 18 other languages lag `en.json` by 72 keys each (not in the audit).** The parity rule's
  case, in the starter itself: a German user reads the paywall's legal note in English. Left to the
  translation session (§3), as the policy requires. `settings.premiumDescription`, removed here,
  had only ever existed in English and French.
- **Settings' Pro banner sold what Pro does not have (not in the audit).** "Premium features ·
  Priority support", a third list beside the two lot 8 had merged into `PRO_BENEFITS`. The banner
  now joins `PRO_BENEFITS`.
- **date-fns's weight is its locales.** 212 KB in the bundle, 186 of them the twenty locales twenty
  languages need; the per-function rule keeps its functions to 26 KB. The RevenueCat stub holds.
- **The tab bar's blur takes the whole app.** expo-blur 15 re-blurs the nearest react-native-screens
  `Screen`, else the activity's content view; the tab bar sits under no `Screen`. Written as a cost
  kept on purpose, with what to drop first.
- **Several audit states had gone stale.** The plural keys the parity item described left with lot
  4; the task-trace comment in `ratingService.ts` left with lot 1's rating fix; the Known gaps the
  context item proposed named release signing, shipped in lot 2. Each rule was written against the
  code as it is.
- **The branch read caught five of its own errors before the push.** The home hero was still title
  case under the rule the same commit wrote; the plural list skipped the two-form languages; the
  bundle section overstated what the locales weigh; one commit message dated the rating comment's
  removal to lot 6, another miscounted the violations it fixed.

The code-review skill then ran on the pushed branch, at medium, and found no bug. Its one factual
claim, that the 18 other language files still carry `settings.premiumDescription`, was wrong: none
ever did.

---

## 15. What verification caught on lot 14

The first lot run from the plan for lots 14 to 22: the facts gathered and the plan written in the
session, one adversarial refute of the plan against the code and the native sources of
react-native-google-mobile-ads 15.8.3 (Android and iOS), an implementation agent, then a review of
the whole diff before the push.

- **The rename would have left CLAUDE.md naming a method that no longer exists.** The plan listed
  the API Layer line; Monetization's contextual-paywall bullet named `showRewardedAd` too. Every old
  method name was grepped across the repository before the commit.
- **iOS has its own benign failures.** Android's `null-activity` (nothing to present into) was a
  condition in the plan; iOS says the same as `nil-vc`, from the show path rather than the file the
  plan cited. `nil-vc` joined the conditions; iOS's `not-ready` stays a non-fatal, since the service
  checks `isLoaded` before it shows.
- **A condition would have been silent in development.** `crashlyticsService.log` echoes nothing on
  its normal path, so dropping the `console.warn`s left a no-fill with no local trace at all.
  `reportAdFailure` warns in `__DEV__` for a condition; a non-fatal already warns through
  `recordError`.
- **A port of bg-remover's rewarded service would hang on Android.** Its `show()` settles on its own
  events, and Android never reports a failed presentation. Each slot keeps `presentFullScreenAd` and
  its deadline.
- **The offer waits for the store, not for the cache.** `isPremium` is seeded from the cached
  entitlement before the store answers, so `useCanServeAd` also waits on `isInitialized`: a
  subscriber whose cache is stale never sees the offer flash.
- **Lot 19's audit note described a cron that does not exist.** `api-cron-scheduled` said the cron
  "stays commented in wrangler.toml"; the file declares none, commented or not. Corrected with the
  deferral.
- **The review found nothing to fix.** It re-read the library's sources for each error shape
  `readCode` normalises (a banner's `googleMobileAds/error-code-no-fill`, a rejected `show()`'s bare
  code) and the keys of the slot map. Two limits stay, written down rather than fixed: iOS reports a
  failed presentation on the load channel, so it is filed under `interstitial_load` or
  `rewarded_load` (worth a line in `ADS.md` when iOS ships); and Android maps only four banner codes,
  so any other reaches JS as `unknown` and becomes a non-fatal: a mediation no-fill would, and the
  starter has no mediation.

Not checked on a device: the machine that ran the lot has the Android SDK but no emulator image, so
the home banner, the Settings section's gates and the breadcrumbs are verified by reading and by the
type checker only.

---

## 16. What verification caught on lot 15

Run as lot 14 was: one adversarial refute of the plan against the code, expo-store-review's and
expo-modules-core's native sources and bg-remover's `sessionSignals`, an implementation agent, then
a review of the whole diff before the push.

- **A widened settle would have reached a native crash.** expo-store-review opens Play's card on
  `appContext.throwingActivity`, from Play Core's completion callback; with no activity in the
  foreground it throws `MissingActivity` where no JS `catch` reaches. Seven hundred milliseconds is
  time enough to leave the app, so after the settle `requestNativeReview` asks for nothing unless the
  app is active, and traces `review_flow_failed` with `app_backgrounded`.
- **A price that did not load is not friction.** The refute proposed marking `offerings_load`
  failures; declined. A boot or foreground failure may never be seen, `PriceRetryNotice` already
  stands in on every selling surface, the contextual paywall refuses without a plan, and Play's card
  does not depend on RevenueCat. Only a purchase or a restore that failed in front of the user is
  marked.
- **The decision had to change everywhere it was written.** The plan rewrote CLAUDE.md and
  `PROJECT_CONTEXT.md`; §4's NetInfo sentence still called connectivity the backend's. It changed
  in the same commit, with §4's "five packages" the backend's removal leaves, now four.
- **VoiceOver would have heard nothing.** `accessibilityLiveRegion` is Android only; the banner
  announces itself through `AccessibilityInfo.announceForAccessibility` on iOS.
- **`UI_COLORS` claimed to follow `tailwind.config.js` whole.** Only its brand entries do, the rest
  copy Tailwind's own palette; the banner's two flat entries joined the second kind, and CLAUDE.md
  says so.
- **The README gave two Expo versions the app does not run** (not in the audit): expo-store-review
  as `^55.0.13`, the SDK 55 line, and expo-notifications as "latest", where the app pins the exact
  version its patch is tied to. Both rows read `package.json` now.
- **The review found nothing to fix.** It re-read the three places a friction is marked, the order
  of the refusals (none of `friction`, `offline` or `promo_collision` disarms the ask for good)
  and the docs at each intermediate commit, which name each reader of connectivity only once it
  exists.

Two questions only a device answers. TalkBack may not announce a live region that mounts already
filled, which is how the banner appears; if it stays silent, the banner keeps a mounted wrapper and
changes its content instead. And the banner's icon is not yet hidden from screen readers; lot 16's
pass over the UI library takes it.

---

## 17. What verification caught on lot 17's colour tokens, and two off-audit fixes

Run from app-factory, whose review of an app's design against the starter found what the
template made every app redo: hues no token reached, a stack the navigation rules assumed and did
not ship, and a rem that shrank every mockup. The plan was checked against the code and the
packages themselves, not by the two-stage workflow (§2); each commit passed `pnpm typecheck` and
`pnpm lint`, and an Android `expo export` of the branch confirmed what Metro and NativeWind make of
it.

- **Two blues stood for one role.** The tab bar's tint, the rewarded button and the RTL banner used
  the Expo template's `#2f95dc` / `#25A4FF`; every other accent was Tailwind's `#3b82f6`. They are
  one role now, `accent`, at `#3b82f6` / `#60a5fa` in dark: the only change of hue a user of the
  starter sees, with the indigo tints (the welcome plate, the offer panel, the home screen's
  sparkles) that join it.
- **Violet meant two things.** `UI_COLORS.brand` drew both Pro and the language row's icon; an app
  whose Pro is gold would have turned its language icon gold. Pro is a role of its own, and the
  language row takes `SettingsRow`'s accent defaults like any other row: it was their only caller.
- **A class that drew nothing.** The About section's `dark:border-violet-500/30` set a border colour
  on a view with no border width; it went rather than being renamed.
- **The palette stays CommonJS.** `tailwind.config.js` `require`s it, and Expo's TypeScript base
  (`allowJs`, `esModuleInterop`) types `palette.accent[500]` from the JS object, so one file feeds the
  classes and the raw values with nothing kept in step by hand. The export holds the module once,
  and compiles `bg-accent-500` to `#3b82f6`.
- **NativeWind's default rem is 14, by its own source** (`withNativeWind`'s `inlineRem = 14`), and
  the starter never set it: with 16 the export compiles `text-base` to 16/24 and `p-4` to 16. Sizes in
  a `StyleSheet` (`WHEEL_ITEM_HEIGHT` 44, the tab bar's label, the buttons' 58) do not move, and
  each holds what grows inside it (a wheel row's `heading` is 18/28).
- **Moving the tabs into a group moved nothing else.** URLs stay `/` and `/settings`, no route was
  typed (`typedRoutes` is off), `remove-api.sh`'s edit of the root layout matches lines the change did
  not touch, and `ADS.md` and the context file follow the two files.

Two questions only a device answers. Whether every screen built from classes reads well an eighth
larger: the onboarding, the paywall's perks and the settings rows at the largest font scale. And
whether the tab bar's blur costs the same inside the stack's `(tabs)` screen as it did over the
whole content view.

---

## 18. What verification caught on lot 16

Run otherwise than the lots before it: noise-remover had already made this pass over the same
components, in its PR #68, and app-factory's rule says a fix found in an app goes back to the
template. So the lot is a port, read diff by diff against what the plan (§3, as it stood) and the
items proposed, and refuted where the app's version carried the app rather than the rule.

- **The plan's roles were the wrong ones.** It proposed `tablist` / `tab` for `SlidingSelector`, as
  deep-focus had it; a theme selector is a choice of one, so it is a `radiogroup` of `radio`s with
  `checked`, like the language rows and the paywall's plans; a `tab` announces a pane that does
  not exist. And `SettingsLinkRow` is a `link`, not the `button` proposed: three of its four rows
  leave the app, and the one that opens something in it passes `role="button"`.
- **A labelled backdrop was the first stop.** The sheet's and the dialog's backdrop were buttons
  named *Close*, so TalkBack landed on *Close* before the title. They are no longer controls (the
  close button, the footer and the back key stay), and a sheet with no title, whose header the
  close button used to force, gets a floating one.
- **One helper did not pass the line of §3.** noise-remover's `useAnnouncement` wraps one effect
  around `announceForAccessibility` and carries no trap: the rule names the call instead.
  `useProgressAnnouncement` ships with no caller because it does carry one: a live region on a
  value that moves many times a second reads nothing else, and CLAUDE.md names it as the
  integration point; `useScreenReaderEnabled` has its caller, the banner.
- **What was the app's stayed in the app.** `SettingsRowIcon` and the optional icon plate serve
  noise-remover's own settings; its light-mode move from 500 to 700 on fills and text is a
  contrast decision taken on its teal, which the starter's blue scale was not measured against
  here, a question for the colour pass, not this lot.
- **`TAB_BAR_HEIGHT` is gone, on purpose.** A constant height let a label scaled to 200 % overrun
  the bar, and the banner and `useTabBarPadding` measured against it. `tabBarHeight(fontScale)`
  replaces it, and an app importing the constant fails at typecheck rather than at 200 %.
- **The banner answers lot 15's open question its own way.** Whether TalkBack announces a live
  region that mounts already filled is still a device question; the banner does not depend on it
  and announces itself through `announceForAccessibility`, once, when it appears.
- **`rating-modal-a11y` stays dropped**, and the known gap says so: `AppRatingModal` is mounted
  nowhere, and whoever wires it back owes it its roles and star labels, the lot's only plural keys.

Nothing here has been heard with TalkBack or seen at 200 %: the environment has no phone, and the
starter's known gaps now say so. The pass on a device is each derived app's, before its first
release.

---

## 19. Resuming in a new session

1. Read this file, then `CLAUDE.md` at the repo root.
2. `git log --oneline origin/main..HEAD`: that is the real unpushed gap.
3. Pick the lot, in §3's order. Pull its items (a planned lot is read off `plannedLot`, which
   also carries the copies the audit filed twice), then search the other lots for items on the same
   files:
   ```bash
   python3 -c "import json;d=json.load(open('docs/boilerplate-audit/audit-items.json'));\
   print(json.dumps([x for x in d if x['plannedLot']==17 and x['status']=='todo'],ensure_ascii=False,indent=1))"
   ```
4. Run the verify-then-refute workflow over the lot's items grouped into families (§2).
5. Apply, one commit per subject, `pnpm typecheck` and `pnpm lint` green each time.
6. Update `status` in `audit-items.json` for what shipped (`done-lotN`, in every copy of an item the
   audit filed twice), or `closed` with a note for an item the lot closes without shipping; then
   the `ITEMS` line of `audit-console.html`, which embeds its own copy of the data: its
   `SHIPPED_LOT` map already knows `done-lot14` to `done-lot22`; then this file's §1 table, and the
   lot's paragraph in §3, which is a plan and goes once the lot has shipped.
7. Push the branch, open the pull request, review it, fix what the review finds, and merge.
