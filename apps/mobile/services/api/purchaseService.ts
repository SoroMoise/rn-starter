import { ENTITLEMENT_PREMIUM, REVENUECAT_API_KEY } from '@/constants/purchases'
import { analyticsService } from '@/services/api/analyticsService'
import { crashlyticsService } from '@/services/api/crashlyticsService'
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PURCHASES_ERROR_CODE,
  PurchasesError,
  PurchasesOffering,
  PurchasesOfferings,
  PurchasesPackage,
} from 'react-native-purchases'

export type PurchaseFailure =
  | 'cancelled'
  | 'pending'
  | 'already_owned'
  | 'not_allowed'
  | 'store_problem'
  | 'network'
  | 'unknown'

const FAILURE_BY_CODE: Partial<Record<string, PurchaseFailure>> = {
  [PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR]: 'cancelled',
  [PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR]: 'pending',
  [PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR]: 'already_owned',
  [PURCHASES_ERROR_CODE.PURCHASE_NOT_ALLOWED_ERROR]: 'not_allowed',
  [PURCHASES_ERROR_CODE.STORE_PROBLEM_ERROR]: 'store_problem',
  [PURCHASES_ERROR_CODE.PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR]: 'store_problem',
  [PURCHASES_ERROR_CODE.PRODUCT_REQUEST_TIMED_OUT_ERROR]: 'store_problem',
  [PURCHASES_ERROR_CODE.NETWORK_ERROR]: 'network',
  [PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR]: 'network',
  [PURCHASES_ERROR_CODE.API_ENDPOINT_BLOCKED]: 'network',
}

export type ProPeriod = 'none' | 'trial' | 'intro' | 'paid'

const PRO_PERIOD_BY_TYPE: Partial<Record<string, ProPeriod>> = {
  TRIAL: 'trial',
  INTRO: 'intro',
}

function classifyError(error: unknown): PurchaseFailure {
  const e = error as Partial<PurchasesError> | undefined
  if (e?.userCancelled === true) return 'cancelled'
  return FAILURE_BY_CODE[String(e?.code ?? '')] ?? 'unknown'
}

async function shareAnalyticsInstanceId(): Promise<void> {
  const instanceId = await analyticsService.appInstanceId()
  if (!instanceId) return
  try {
    await Purchases.setFirebaseAppInstanceID(instanceId)
  } catch {
    crashlyticsService.log('firebase_app_instance_id not shared with RevenueCat')
  }
}

export const purchaseService = {
  async initialize(): Promise<void> {
    Purchases.configure({ apiKey: REVENUECAT_API_KEY })
    if (__DEV__) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG)
    }
    void shareAnalyticsInstanceId()
  },

  async getCustomerInfo(): Promise<CustomerInfo> {
    return Purchases.getCustomerInfo()
  },

  async getAppUserId(): Promise<string> {
    return Purchases.getAppUserID()
  },

  managementUrl({ customerInfo }: { customerInfo: CustomerInfo }): string | null {
    return customerInfo.managementURL
  },

  hasSandboxPurchase({ customerInfo }: { customerInfo: CustomerInfo }): boolean {
    return Object.values(customerInfo.entitlements.all).some((entitlement) => entitlement.isSandbox)
  },

  isPremiumActive({ customerInfo }: { customerInfo: CustomerInfo }): boolean {
    return !!customerInfo.entitlements.active[ENTITLEMENT_PREMIUM]
  },

  proPeriod({ customerInfo }: { customerInfo: CustomerInfo }): ProPeriod {
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_PREMIUM]
    if (!entitlement) return 'none'
    return PRO_PERIOD_BY_TYPE[entitlement.periodType] ?? 'paid'
  },

  async getOfferings(): Promise<PurchasesOfferings> {
    return Purchases.getOfferings()
  },

  async getOfferingForPlacement({
    placementId,
  }: {
    placementId: string
  }): Promise<PurchasesOffering | null> {
    return Purchases.getCurrentOfferingForPlacement(placementId)
  },

  async purchasePackage({ pkg }: { pkg: PurchasesPackage }): Promise<CustomerInfo> {
    const result = await Purchases.purchasePackage(pkg)
    return result.customerInfo
  },

  async restorePurchases(): Promise<CustomerInfo> {
    return Purchases.restorePurchases()
  },

  reportFailure({ error, source }: { error: unknown; source: string }): PurchaseFailure {
    const reason = classifyError(error)
    if (reason === 'unknown') {
      const code = (error as Partial<PurchasesError> | undefined)?.code
      void crashlyticsService.recordError(error, { source, code: String(code ?? 'none') })
    } else {
      crashlyticsService.log(`${source} failed: ${reason}`)
    }
    return reason
  },
}
