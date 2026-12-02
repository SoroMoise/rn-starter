import { engagementStorage } from '@/services/storage/domains/engagement'

export type SessionContext = {
  installDate: number
  sessionCount: number
  daysSinceInstall: number
}

const DAY_MS = 24 * 60 * 60 * 1000

let _sessionContext: SessionContext | null = null

export const engagementService = {
  async initSession(): Promise<SessionContext> {
    const now = Date.now()

    let installDate = engagementStorage.getInstallDate()
    if (!installDate) {
      installDate = now
      engagementStorage.setInstallDate(installDate)
    }

    const sessionCount = engagementStorage.getSessionCount() + 1
    engagementStorage.setSessionCount(sessionCount)

    const daysSinceInstall = Math.floor((now - installDate) / DAY_MS)

    _sessionContext = { installDate, sessionCount, daysSinceInstall }
    return _sessionContext
  },

  getSessionContext(): SessionContext | null {
    return _sessionContext
  },

  currentSession(): { sessionCount: number; daysSinceInstall: number } {
    const now = Date.now()
    const installDate = engagementStorage.getInstallDate() ?? now
    return {
      sessionCount: _sessionContext?.sessionCount ?? engagementStorage.getSessionCount() + 1,
      daysSinceInstall: Math.max(0, Math.floor((now - installDate) / DAY_MS)),
    }
  },

  async getPaywallContext(): Promise<{ paywallCount: number }> {
    const paywallCount = engagementStorage.getPaywallShownCount()
    return { paywallCount }
  },

  async incrementPaywallCount(): Promise<number> {
    const current = engagementStorage.getPaywallShownCount()
    const next = current + 1
    engagementStorage.setPaywallShownCount(next)
    return next
  },
}
