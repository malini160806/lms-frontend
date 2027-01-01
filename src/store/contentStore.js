import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { notesByTopic, getNotesByTopic } from '@/data/mock/notes'

export const BLOCK_TYPES = ['text', 'image', 'formula', 'video', 'pdf']

function blankBlock(type) {
  const base = { id: `block-${Date.now()}`, type }
  if (type === 'text') return { ...base, text: 'New paragraph…' }
  if (type === 'formula') return { ...base, text: 'E = σ / ε' }
  if (type === 'image' || type === 'video' || type === 'pdf') return { ...base, caption: `New ${type} resource` }
  return base
}

export const useContentStore = create(
  persist(
    (set, get) => ({
      contentByTopic: notesByTopic,
      visibility: {}, // { [topicId]: boolean } - defaults to visible
      history: {}, // { [topicId]: [{ savedAt, blocks }] }

      // Falls back to the static default note (same as the old direct-import
      // path) only for a topic the editor has never touched - once an admin
      // edits a topic's blocks, contentByTopic[topicId] always wins.
      getBlocks: (topicId) => get().contentByTopic[topicId] ?? getNotesByTopic(topicId),
      isVisible: (topicId) => get().visibility[topicId] ?? true,

      addBlock: (topicId, type) =>
        set((state) => ({
          contentByTopic: {
            ...state.contentByTopic,
            [topicId]: [...(state.contentByTopic[topicId] ?? []), blankBlock(type)],
          },
        })),
      removeBlock: (topicId, blockId) =>
        set((state) => ({
          contentByTopic: {
            ...state.contentByTopic,
            [topicId]: (state.contentByTopic[topicId] ?? []).filter((b, i) => `${b.id ?? i}` !== blockId),
          },
        })),
      updateBlockText: (topicId, index, text) =>
        set((state) => ({
          contentByTopic: {
            ...state.contentByTopic,
            [topicId]: (state.contentByTopic[topicId] ?? []).map((b, i) => (i === index ? { ...b, text } : b)),
          },
        })),
      updateBlockItems: (topicId, index, itemsText) =>
        set((state) => ({
          contentByTopic: {
            ...state.contentByTopic,
            [topicId]: (state.contentByTopic[topicId] ?? []).map((b, i) =>
              i === index ? { ...b, items: itemsText.split('\n') } : b,
            ),
          },
        })),
      reorderBlock: (topicId, index, direction) =>
        set((state) => {
          const blocks = [...(state.contentByTopic[topicId] ?? [])]
          const target = index + direction
          if (target < 0 || target >= blocks.length) return state
          ;[blocks[index], blocks[target]] = [blocks[target], blocks[index]]
          return { contentByTopic: { ...state.contentByTopic, [topicId]: blocks } }
        }),
      toggleVisibility: (topicId) =>
        set((state) => ({ visibility: { ...state.visibility, [topicId]: !(state.visibility[topicId] ?? true) } })),

      saveVersion: (topicId) =>
        set((state) => ({
          history: {
            ...state.history,
            [topicId]: [
              { savedAt: new Date().toISOString(), blocks: state.contentByTopic[topicId] ?? [] },
              ...(state.history[topicId] ?? []),
            ].slice(0, 10),
          },
        })),
      restoreVersion: (topicId, index) =>
        set((state) => {
          const version = state.history[topicId]?.[index]
          if (!version) return state
          return { contentByTopic: { ...state.contentByTopic, [topicId]: version.blocks } }
        }),
    }),
    { name: 'c3one-content-admin' },
  ),
)
