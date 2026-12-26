import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUiStore = create(
  persist(
    (set) => ({
      theme: 'system',
      isMobileNavDrawerOpen: false,
      isAdminSidebarCollapsed: false,
      setTheme: (theme) => set({ theme }),
      openMobileNavDrawer: () => set({ isMobileNavDrawerOpen: true }),
      closeMobileNavDrawer: () => set({ isMobileNavDrawerOpen: false }),
      toggleAdminSidebarCollapsed: () => set((s) => ({ isAdminSidebarCollapsed: !s.isAdminSidebarCollapsed })),
    }),
    { name: 'c3one-ui' },
  ),
)
