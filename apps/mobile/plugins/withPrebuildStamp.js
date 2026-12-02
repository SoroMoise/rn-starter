const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const { withAppBuildGradle } = require('@expo/config-plugins')

// `expo run:android` prebuilds only when android/ is missing, and build:aab and build:install call
// Gradle directly: a tree generated while a permission was blocked went on building an app without
// it long after the config declared it. preBuild refuses a tree generated from other inputs.
const BLOCK_BEGIN = '// @generated begin withPrebuildStamp'
const BLOCK_END = '// @generated end withPrebuildStamp'
const GENERATED_BLOCK = new RegExp(`\\n?${BLOCK_BEGIN}[\\s\\S]*?${BLOCK_END}\\n?`)

const CONFIG_FILES = ['app.config.js', 'package.json']
const PLUGINS_DIRECTORY = 'plugins'

function collectReferencedFiles(value, files = new Set()) {
  if (typeof value === 'string') {
    if (value.startsWith('./')) files.add(path.posix.normalize(value))
  } else if (Array.isArray(value)) {
    for (const item of value) collectReferencedFiles(item, files)
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectReferencedFiles(item, files)
  }
  return files
}

function digestInputs({ projectRoot, config }) {
  const plugins = fs
    .readdirSync(path.join(projectRoot, PLUGINS_DIRECTORY))
    .map((name) => `${PLUGINS_DIRECTORY}/${name}`)
  const androidConfig = Object.entries(config).filter(([key]) => key !== 'ios')
  const names = new Set([...CONFIG_FILES, ...plugins, ...collectReferencedFiles(androidConfig)])

  return [...names]
    .filter((name) =>
      fs.statSync(path.join(projectRoot, name), { throwIfNoEntry: false })?.isFile()
    )
    .sort()
    .map((name) => [
      name,
      crypto
        .createHash('sha256')
        .update(fs.readFileSync(path.join(projectRoot, name)))
        .digest('hex'),
    ])
}

const gradleCheck = (inputs) => `
${BLOCK_BEGIN}
def prebuildStampRoot = rootProject.file("..")
def prebuildStampInputs = [
${inputs.map(([name, digest]) => `    '${name}': '${digest}'`).join(',\n')}
]

tasks.matching { it.name == "preBuild" }.configureEach {
    doFirst {
        def changed = prebuildStampInputs.findAll { name, digest ->
            def input = new File(prebuildStampRoot, name)
            !input.isFile() || java.security.MessageDigest.getInstance("SHA-256").digest(input.bytes).encodeHex().toString() != digest
        }.keySet()
        if (!changed.isEmpty()) {
            throw new GradleException(
                "android/ was generated from another version of \${changed.join(", ")}.\\n" +
                "Regenerate it: pnpm --filter mobile preb:android --clean\\n" +
                "Built as it is, the app would lack whatever changed since (a permission, a manifest entry, a Gradle setting), and nothing would say so until it is used."
            )
        }
    }
}
${BLOCK_END}
`

function withPrebuildStamp(config) {
  return withAppBuildGradle(config, (mod) => {
    const inputs = digestInputs({ projectRoot: mod.modRequest.projectRoot, config })

    mod.modResults.contents =
      mod.modResults.contents.replace(GENERATED_BLOCK, '') + gradleCheck(inputs)
    return mod
  })
}

module.exports = withPrebuildStamp
