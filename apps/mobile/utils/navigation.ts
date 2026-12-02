import { router, type Href } from 'expo-router'

// Over a stack route, `replace` is resolved against the root stack and gives `(tabs)` a new key:
// every tab was rebuilt each time a flow ended. `navigate` to the group already under the popped
// routes keeps it and only picks the tab.
export const resetToHome = (href: Href = '/') => {
  if (!router.canDismiss()) {
    router.replace(href)
    return
  }
  router.dismissAll()
  router.navigate(href)
}
