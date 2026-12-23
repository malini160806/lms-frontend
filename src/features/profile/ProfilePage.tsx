import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, GraduationCap, Mail, Phone } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { UserAvatar } from '@/components/common/UserAvatar'
import { FormField } from '@/components/forms/FormField'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { profileSchema, type ProfileFormValues } from '@/schemas/profile'
import { useAuthStore } from '@/stores/useAuthStore'
import { toast } from '@/utils/toast'
import type { StudentProfile } from '@/types'

export function ProfilePage() {
  const currentUser = useAuthStore((s) => s.currentUser) as StudentProfile | null
  const updateCurrentUser = useAuthStore((s) => s.updateCurrentUser)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentUser?.name ?? '',
      email: currentUser?.email ?? '',
      mobile: currentUser?.mobile ?? '',
      collegeName: currentUser?.collegeName ?? '',
      degree: currentUser?.degree ?? '',
      department: currentUser?.department ?? '',
      targetExam: currentUser?.targetExam ?? '',
      targetExamYear: currentUser?.targetExamYear,
    },
  })

  async function onSubmit(values: ProfileFormValues) {
    await new Promise((r) => setTimeout(r, 500))
    updateCurrentUser({ name: values.name, mobile: values.mobile })
    toast.success('Profile updated successfully')
  }

  if (!currentUser) return null

  return (
    <PageContainer>
      <PageHeader title="My Profile" description="Manage your personal and academic information." />

      <div className="profile-header-card">
        <div className="profile-avatar-upload">
          <UserAvatar name={currentUser.name} src={currentUser.avatarUrl} size="xl" />
          <button type="button" className="profile-avatar-upload-button" aria-label="Change profile photo">
            <Camera className="ui-dropdown-item-icon" />
          </button>
        </div>
        <div>
          <p className="text-page-title">{currentUser.name}</p>
          <span className="profile-meta-item">
            <Mail className="ui-dropdown-item-icon" /> {currentUser.email}
          </span>
          <span className="profile-meta-item">
            <GraduationCap className="ui-dropdown-item-icon" /> {currentUser.targetExam} {currentUser.targetExamYear}
          </span>
        </div>
      </div>

      <form className="dashboard-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <p className="card-title">Personal Information</p>
        <div className="form-row" data-cols="2">
          <FormField label="Full name" required error={errors.name?.message}>
            <Input invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField label="Email" required>
            <Input disabled {...register('email')} />
          </FormField>
        </div>
        <FormField label="Mobile number" required error={errors.mobile?.message}>
          <Input invalid={!!errors.mobile} {...register('mobile')} />
        </FormField>

        <p className="card-title">Academic Information</p>
        <div className="form-row" data-cols="2">
          <FormField label="College">
            <Input {...register('collegeName')} />
          </FormField>
          <FormField label="Degree">
            <Input {...register('degree')} />
          </FormField>
        </div>
        <div className="form-row" data-cols="2">
          <FormField label="Target Examination">
            <Input {...register('targetExam')} />
          </FormField>
          <FormField label="Target Year">
            <Input type="number" {...register('targetExamYear')} />
          </FormField>
        </div>

        <div className="card-footer">
          <span className="profile-meta-item text-caption">
            <Phone className="ui-dropdown-item-icon" /> Changes are saved locally for this demo.
          </span>
          <Button type="submit" loading={isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
