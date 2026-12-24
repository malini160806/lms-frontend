import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUiStore = create(
  persist(
    (set) => ({
      theme: 'system',
      isMobileNavDrawerOpen: false,
      setTheme: (theme) => set({ theme }),
      openMobileNavDrawer: () => set({ isMobileNavDrawerOpen: true }),
      closeMobileNavDrawer: () => set({ isMobileNavDrawerOpen: false }),
    }),
    { name: 'c3one-ui' },
  ),
)
