import { PaywallVisibilityContext } from '@/contexts/PaywallVisibilityContext'
import { useContext } from 'react'

export function usePaywallVisible(): boolean {
  return useContext(PaywallVisibilityContext)
}
