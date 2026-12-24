import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface UIState {
  sidebarCollapsed: boolean
  mobileDrawerOpen: boolean
  questionPaletteOpen: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (value: boolean) => void
  openMobileDrawer: () => void
  closeMobileDrawer: () => void
  toggleMobileDrawer: () => void
  toggleQuestionPalette: () => void
  closeQuestionPalette: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileDrawerOpen: false,
      questionPaletteOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),
      openMobileDrawer: () => set({ mobileDrawerOpen: true }),
      closeMobileDrawer: () => set({ mobileDrawerOpen: false }),
      toggleMobileDrawer: () => set((s) => ({ mobileDrawerOpen: !s.mobileDrawerOpen })),
      toggleQuestionPalette: () => set((s) => ({ questionPaletteOpen: !s.questionPaletteOpen })),
      closeQuestionPalette: () => set({ questionPaletteOpen: false }),
    }),
    {
      name: 'c3one:ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
    },
  ),
)
