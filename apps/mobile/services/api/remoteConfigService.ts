import { REMOTE_FETCH_INTERVAL_MS, type RemoteKey } from '@/constants/remoteConfig'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import {
  activate,
  fetch as fetchRemote,
  getAll,
  getRemoteConfig,
  getValue,
  setConfigSettings,
} from '@react-native-firebase/remote-config'

const REMOTE_SOURCE = 'remote'
const TRUE_VALUES: readonly string[] = ['1', 'true', 't', 'yes', 'y', 'on']

let ready: Promise<void> | null = null
let activated = false
let fetched: Promise<boolean> = Promise.resolve(false)
let launchValues: Readonly<Record<string, string>> = {}

const readActivated = (key: RemoteKey): string | null => {
  try {
    const value = getValue(getRemoteConfig(), key)
    return value.getSource() === REMOTE_SOURCE ? value.asString().trim() : null
  } catch {
    return null
  }
}

const snapshotActivated = (): Record<string, string> => {
  const values: Record<string, string> = {}
  for (const [key, value] of Object.entries(getAll(getRemoteConfig()))) {
    if (value.getSource() === REMOTE_SOURCE) values[key] = value.asString().trim()
  }
  return values
}

const readRemote = ({ key, live }: { key: RemoteKey; live?: boolean }): string | null =>
  live ? readActivated(key) : (launchValues[key] ?? null)

const start = async (): Promise<void> => {
  try {
    const config = getRemoteConfig()
    await setConfigSettings(config, {
      minimumFetchIntervalMillis: __DEV__ ? 0 : REMOTE_FETCH_INTERVAL_MS,
    })
    await activate(config)
    launchValues = snapshotActivated()
    activated = true
    // 24.0.0's modular fetchConfig calls a method its instance lacks and throws before any
    // request: no build that used it ever fetched.
    fetched = fetchRemote(config).then(
      () => true,
      () => {
        crashlyticsService.log('remote config: fetch failed')
        return false
      }
    )
  } catch (error) {
    void crashlyticsService.recordError(error, { source: 'remote_config_init' })
  }
}

export const remoteConfigService = {
  init: (): Promise<void> => (ready ??= start()),

  isActivated: (): boolean => activated,

  async activateFetched(): Promise<boolean> {
    await remoteConfigService.init()
    if (!(await fetched)) return false
    try {
      await activate(getRemoteConfig())
      return true
    } catch {
      return false
    }
  },

  number({
    key,
    fallback,
    min,
    max,
    live,
  }: {
    key: RemoteKey
    fallback: number
    min: number
    max: number
    live?: boolean
  }): number {
    const raw = readRemote({ key, live })
    if (raw === null || raw === '') return fallback
    const value = Number(raw)
    return Number.isInteger(value) && value >= min && value <= max ? value : fallback
  },

  isOn(key: RemoteKey): boolean {
    const raw = readRemote({ key })
    return raw === null || raw === '' || TRUE_VALUES.includes(raw.toLowerCase())
  },
}
