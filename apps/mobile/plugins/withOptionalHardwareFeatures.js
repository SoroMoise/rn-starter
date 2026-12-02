const { withAndroidManifest } = require('@expo/config-plugins')

// Play infers a required feature from the portrait lock (screen.portrait) and from the
// ACCESS_WIFI_STATE a library declares (wifi, NetInfo). Left required, they keep the app off
// Chromebooks, Android XR and devices without Wi-Fi, and the Play Console holds the release back.
const OPTIONAL_FEATURES = ['android.hardware.screen.portrait', 'android.hardware.wifi']

function withOptionalHardwareFeatures(config) {
  return withAndroidManifest(config, (mod) => {
    const { 'uses-feature': declared = [], ...rest } = mod.modResults.manifest
    const features = [...declared]

    for (const name of OPTIONAL_FEATURES) {
      const entry = features.find((feature) => feature.$?.['android:name'] === name)
      if (entry) entry.$['android:required'] = 'false'
      else features.push({ $: { 'android:name': name, 'android:required': 'false' } })
    }

    const { $, 'uses-permission': permissions, ...elements } = rest
    mod.modResults.manifest = {
      $,
      ...(permissions ? { 'uses-permission': permissions } : {}),
      'uses-feature': features,
      ...elements,
    }
    return mod
  })
}

module.exports = withOptionalHardwareFeatures
