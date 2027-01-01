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
    {
      name: 'c3one-ui',
      // The drawer is transient UI state, not a preference - persisting it
      // would let a tab closed mid-open reopen the mobile drawer on next load.
      partialize: (s) => ({ theme: s.theme, isAdminSidebarCollapsed: s.isAdminSidebarCollapsed }),
    },
  ),
)
