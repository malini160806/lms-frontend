import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Document uploads are intentionally never persisted here - only filenames,
// for a demonstration-only "attached" state. No file contents or real ID
// documents are stored in localStorage.
export const useOnboardingStore = create(
  persist(
    (set) => ({
      step: 0,
      personal: null,
      education: null,
      status: null,
      documents: {},

      setStep: (step) => set({ step }),
      savePersonal: (data) => set({ personal: data }),
      saveEducation: (data) => set({ education: data }),
      saveStatus: (data) => set({ status: data }),
      attachDocument: (type, fileName) =>
        set((state) => ({ documents: { ...state.documents, [type]: fileName } })),
      reset: () => set({ step: 0, personal: null, education: null, status: null, documents: {} }),
    }),
    { name: 'c3one-onboarding' },
  ),
)
