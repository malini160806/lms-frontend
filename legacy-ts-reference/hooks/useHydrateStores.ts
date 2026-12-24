import { useEffect } from 'react'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useBookmarkStore } from '@/stores/useBookmarkStore'
import { useChatStore } from '@/stores/useChatStore'
import { useContentStore } from '@/stores/useContentStore'
import { useFeedbackStore } from '@/stores/useFeedbackStore'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'
import { useTestAdminStore } from '@/stores/useTestAdminStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'

export function useHydrateStores() {
  useEffect(() => {
    useBookmarkStore.getState().hydrateSeed()
    useNotificationStore.getState().hydrateSeed()
    useChatStore.getState().hydrateSeed()
    useFeedbackStore.getState().hydrateSeed()
    useAdminCatalogStore.getState().hydrateSeed()
    useQuestionBankStore.getState().hydrateSeed()
    useTestAdminStore.getState().hydrateSeed()
    useUserAdminStore.getState().hydrateSeed()
    useSyllabusStore.getState().hydrateSeed()
    useContentStore.getState().hydrateSeed()
  }, [])
}
