import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { BookmarkItem } from '@/types'
import { bookmarks as seedBookmarks } from '@/data'
import { generateId } from '@/utils/id'

interface BookmarkState {
  items: BookmarkItem[]
  hydrated: boolean
  hydrateSeed: () => void
  getForStudent: (studentId: string) => BookmarkItem[]
  isBookmarked: (studentId: string, type: BookmarkItem['type'], refId: string) => boolean
  addBookmark: (bookmark: Omit<BookmarkItem, 'id' | 'createdAt'>) => void
  removeBookmark: (id: string) => void
  toggleBookmark: (bookmark: Omit<BookmarkItem, 'id' | 'createdAt'>) => void
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ items: seedBookmarks, hydrated: true })
      },

      getForStudent: (studentId) => get().items.filter((b) => b.studentId === studentId),

      isBookmarked: (studentId, type, refId) =>
        get().items.some((b) => b.studentId === studentId && b.type === type && b.refId === refId),

      addBookmark: (bookmark) =>
        set((s) => ({ items: [{ ...bookmark, id: generateId('bm'), createdAt: new Date().toISOString() }, ...s.items] })),

      removeBookmark: (id) => set((s) => ({ items: s.items.filter((b) => b.id !== id) })),

      toggleBookmark: (bookmark) => {
        const existing = get().items.find(
          (b) => b.studentId === bookmark.studentId && b.type === bookmark.type && b.refId === bookmark.refId,
        )
        if (existing) {
          get().removeBookmark(existing.id)
        } else {
          get().addBookmark(bookmark)
        }
      },
    }),
    {
      name: 'c3one:bookmarks',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
