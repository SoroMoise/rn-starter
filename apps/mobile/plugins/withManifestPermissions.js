const { withAndroidManifest } = require('@expo/config-plugins')

const qualified = (name) => (name.includes('.') ? name : `android.permission.${name}`)

// Expo only ever adds `tools:node="remove"` entries, and adds a declared permission only when no
// entry of that name exists. A permission taken off `blockedPermissions` kept its removal in an
// android/ prebuilt without --clean, the release manifest lacked it, and a runtime permission
// missing from the manifest is refused with no dialog.
function withManifestPermissions(config) {
  return withAndroidManifest(config, (mod) => {
    const blocked = new Set((mod.android?.blockedPermissions ?? []).map(qualified))
    const declared = (mod.android?.permissions ?? [])
      .map(qualified)
      .filter((name) => !blocked.has(name))

    const manifest = mod.modResults.manifest
    const kept = (manifest['uses-permission'] ?? []).filter(
      (entry) => entry.$?.['tools:node'] !== 'remove' || blocked.has(entry.$['android:name'])
    )
    for (const name of declared) {
      if (!kept.some((entry) => entry.$?.['android:name'] === name)) {
        kept.push({ $: { 'android:name': name } })
      }
    }
    manifest['uses-permission'] = kept
    return mod
  })
}

module.exports = withManifestPermissions
