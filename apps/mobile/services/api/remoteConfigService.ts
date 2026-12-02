import { REMOTE_FETCH_INTERVAL_MS, type RemoteKey } from '@/constants/remoteConfig'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import {
  activate,
  fetch as fetchRemote,
  getRemoteConfig,
  getValue,
  setConfigSettings,
} from '@react-native-firebase/remote-config'

const REMOTE_SOURCE = 'remote'
const FALSE_VALUES: readonly string[] = ['false', '0']

let ready: Promise<void> | null = null

const readRemote = (key: RemoteKey): string | null => {
  try {
    const value = getValue(getRemoteConfig(), key)
    return value.getSource() === REMOTE_SOURCE ? value.asString().trim() : null
  } catch {
    return null
  }
}

const start = async (): Promise<void> => {
  try {
    const config = getRemoteConfig()
    await setConfigSettings(config, {
      minimumFetchIntervalMillis: __DEV__ ? 0 : REMOTE_FETCH_INTERVAL_MS,
    })
    await activate(config)
    // 24.0.0's modular fetchConfig calls a method its instance lacks and throws before any
    // request: no build that used it ever fetched.
    fetchRemote(config).catch(() => crashlyticsService.log('remote config: fetch failed'))
  } catch (error) {
    void crashlyticsService.recordError(error, { source: 'remote_config_init' })
  }
}

export const remoteConfigService = {
  init: (): Promise<void> => (ready ??= start()),

  number({
    key,
    fallback,
    min,
    max,
  }: {
    key: RemoteKey
    fallback: number
    min: number
    max: number
  }): number {
    const raw = readRemote(key)
    if (raw === null || raw === '') return fallback
    const value = Number(raw)
    return Number.isInteger(value) && value >= min && value <= max ? value : fallback
  },

  isOn(key: RemoteKey): boolean {
    const raw = readRemote(key)?.toLowerCase()
    return raw === undefined || !FALSE_VALUES.includes(raw)
  },
}
