const path = require('path')
const { getConfig } = require('@expo/config')

const projectRoot = path.dirname(require.resolve('../package.json'))

const DEVELOPMENT_OVERRIDES = [
  {
    name: 'FORCE_FREE',
    isSet: (extra) => extra?.purchases?.forceFree === true,
    reason: 'locks every subscriber out of what they pay for',
  },
  {
    name: 'FORCE_PRO',
    isSet: (extra) => extra?.purchases?.forcePro === true,
    reason: 'gives Pro away to every user',
  },
  {
    name: 'UMP_DEBUG_GEOGRAPHY',
    isSet: (extra) => String(extra?.consentDebug?.geography ?? '').trim() !== '',
    reason: "is a development aid for Google's consent form",
  },
  {
    name: 'UMP_TEST_DEVICE_IDS',
    isSet: (extra) => String(extra?.consentDebug?.testDeviceIds ?? '').trim() !== '',
    reason: "is a development aid for Google's consent form",
  },
]

require('@expo/env').load(projectRoot, { silent: true })
process.chdir(projectRoot)
const { exp } = getConfig(projectRoot, { isPublicConfig: true, skipSDKVersionRequirement: true })
const onGitHub = process.env.GITHUB_ACTIONS === 'true'

// A warning, never a refusal: Play lets the Pro products be created only once a build is on a
// track, so the first internal releases go up before RevenueCat holds a key.
const revenueCatKey = String(exp.extra?.purchases?.androidApiKey ?? '').trim()
if (revenueCatKey === '' || revenueCatKey.startsWith('goog_XXXX')) {
  console.warn(
    `${onGitHub ? '::warning::' : 'warning: '}REVENUECAT_ANDROID_API_KEY is missing, empty or ` +
      "still the template's goog_XXXX placeholder: this build's paywall cannot load an offer and " +
      'sells nothing. Set it (apps/mobile/.env, the MOBILE_DOTENV secret) before the release ' +
      'reaches users.'
  )
}

const found = DEVELOPMENT_OVERRIDES.filter((override) => override.isSet(exp.extra))
if (found.length > 0) {
  const prefix = onGitHub ? '::error::' : ''
  for (const { name, reason } of found) {
    console.error(`${prefix}${name} is set for a release build: it ${reason}.`)
  }
  console.error(
    `${prefix}A release is never built with a development override: unset it wherever it comes ` +
      'from (apps/mobile/.env, .env.local, the shell, the MOBILE_DOTENV secret) and build again.'
  )
  process.exit(1)
}
