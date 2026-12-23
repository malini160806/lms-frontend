import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface AdminSettings {
  institutionName: string
  supportEmail: string
  supportPhone: string
  defaultNegativeMarking: number
  defaultAttemptLimit: number
  autoApproveQuestions: boolean
  allowDailyChallenges: boolean
  maintenanceMode: boolean
  emailNotifications: boolean
  smsNotifications: boolean
}

interface AdminSettingsState {
  settings: AdminSettings
  updateSettings: (patch: Partial<AdminSettings>) => void
}

const DEFAULT_SETTINGS: AdminSettings = {
  institutionName: 'C³ One Platform',
  supportEmail: 'support@ccube.edu',
  supportPhone: '+91 44 4567 8900',
  defaultNegativeMarking: 0.33,
  defaultAttemptLimit: 2,
  autoApproveQuestions: false,
  allowDailyChallenges: true,
  maintenanceMode: false,
  emailNotifications: true,
  smsNotifications: false,
}

export const useAdminSettingsStore = create<AdminSettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
    }),
    {
      name: 'c3one:admin-settings',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
