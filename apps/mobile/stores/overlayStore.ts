import { create } from 'zustand'

interface OverlayStore {
  count: number
  hold: () => void
  release: () => void
}

export const useOverlayStore = create<OverlayStore>()((set) => ({
  count: 0,
  hold: () => set((s) => ({ count: s.count + 1 })),
  release: () => set((s) => ({ count: Math.max(0, s.count - 1) })),
}))
