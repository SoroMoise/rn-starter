import { router, type Href } from 'expo-router'

let currentPathname = '/'

export const rememberPathname = (pathname: string): void => {
  currentPathname = pathname
}

export const currentPath = (): string => currentPathname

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
