import { Construction } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { EmptyState } from '@/components/common/EmptyState'

export function ComingSoonPage({ title }: { title: string }) {
  return (
    <PageContainer>
      <EmptyState icon={Construction} title={title} description="This screen is being built and will be available soon." />
    </PageContainer>
  )
}
