import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ApprovalStatus, ContentBlock, StudyMaterial } from '@/types'
import { studyMaterials as seedMaterials } from '@/data'
import { generateId } from '@/utils/id'

export type ManagedStudyMaterial = StudyMaterial & { reviewStatus: ApprovalStatus }

interface ContentState {
  materials: ManagedStudyMaterial[]
  hydrated: boolean
  hydrateSeed: () => void
  updateTitle: (materialId: string, title: string) => void
  addBlock: (materialId: string, block: Omit<ContentBlock, 'id'>) => void
  deleteBlock: (materialId: string, blockId: string) => void
  setReviewStatus: (materialId: string, status: ApprovalStatus) => void
}

export const useContentStore = create<ContentState>()(
  persist(
    (set, get) => ({
      materials: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ materials: seedMaterials.map((m) => ({ ...m, reviewStatus: 'approved' as ApprovalStatus })), hydrated: true })
      },

      updateTitle: (materialId, title) =>
        set((s) => ({ materials: s.materials.map((m) => (m.id === materialId ? { ...m, title, lastUpdatedAt: new Date().toISOString() } : m)) })),

      addBlock: (materialId, block) =>
        set((s) => ({
          materials: s.materials.map((m) =>
            m.id === materialId
              ? {
                  ...m,
                  blocks: [...m.blocks, { ...block, id: generateId('block') } as ContentBlock],
                  version: m.version + 1,
                  lastUpdatedAt: new Date().toISOString(),
                }
              : m,
          ),
        })),

      deleteBlock: (materialId, blockId) =>
        set((s) => ({
          materials: s.materials.map((m) =>
            m.id === materialId ? { ...m, blocks: m.blocks.filter((b) => b.id !== blockId), version: m.version + 1 } : m,
          ),
        })),

      setReviewStatus: (materialId, status) =>
        set((s) => ({ materials: s.materials.map((m) => (m.id === materialId ? { ...m, reviewStatus: status } : m)) })),
    }),
    {
      name: 'c3one:content',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
