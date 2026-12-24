import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Highlight, PersonalNote, ReadingProgress } from '@/types'
import { generateId } from '@/utils/id'

interface ReaderState {
  progressByKey: Record<string, ReadingProgress>
  highlights: Highlight[]
  notes: PersonalNote[]
  fontSize: number
  zoomLevel: number
  setZoom: (level: number) => void
  setFontSize: (size: number) => void
  saveProgress: (studentId: string, materialId: string, lastBlockId: string, percentComplete: number) => void
  getProgress: (studentId: string, materialId: string) => ReadingProgress | undefined
  addHighlight: (highlight: Omit<Highlight, 'id' | 'createdAt'>) => void
  removeHighlight: (id: string) => void
  addNote: (note: Omit<PersonalNote, 'id' | 'createdAt'>) => void
  removeNote: (id: string) => void
  getNotesForMaterial: (studentId: string, materialId: string) => PersonalNote[]
  getHighlightsForMaterial: (studentId: string, materialId: string) => Highlight[]
}

export const useReaderStore = create<ReaderState>()(
  persist(
    (set, get) => ({
      progressByKey: {},
      highlights: [],
      notes: [],
      fontSize: 16,
      zoomLevel: 100,

      setZoom: (level) => set({ zoomLevel: Math.min(160, Math.max(70, level)) }),
      setFontSize: (size) => set({ fontSize: Math.min(22, Math.max(13, size)) }),

      saveProgress: (studentId, materialId, lastBlockId, percentComplete) =>
        set((s) => ({
          progressByKey: {
            ...s.progressByKey,
            [`${studentId}:${materialId}`]: {
              materialId,
              studentId,
              lastBlockId,
              percentComplete,
              updatedAt: new Date().toISOString(),
            },
          },
        })),

      getProgress: (studentId, materialId) => get().progressByKey[`${studentId}:${materialId}`],

      addHighlight: (highlight) =>
        set((s) => ({ highlights: [...s.highlights, { ...highlight, id: generateId('hl'), createdAt: new Date().toISOString() }] })),

      removeHighlight: (id) => set((s) => ({ highlights: s.highlights.filter((h) => h.id !== id) })),

      addNote: (note) =>
        set((s) => ({ notes: [...s.notes, { ...note, id: generateId('note'), createdAt: new Date().toISOString() }] })),

      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      getNotesForMaterial: (studentId, materialId) =>
        get().notes.filter((n) => n.studentId === studentId && n.materialId === materialId),

      getHighlightsForMaterial: (studentId, materialId) =>
        get().highlights.filter((h) => h.studentId === studentId && h.materialId === materialId),
    }),
    {
      name: 'c3one:reader',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
