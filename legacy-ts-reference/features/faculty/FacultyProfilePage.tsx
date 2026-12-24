import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, GraduationCap, Mail } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { UserAvatar } from '@/components/common/UserAvatar'
import { FormField } from '@/components/forms/FormField'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { facultyProfileSchema, type FacultyProfileFormValues } from '@/schemas/profile'
import { useAuthStore } from '@/stores/useAuthStore'
import { toast } from '@/utils/toast'
import type { FacultyProfile } from '@/types'

export function FacultyProfilePage() {
  const currentUser = useAuthStore((s) => s.currentUser) as FacultyProfile | null
  const updateCurrentUser = useAuthStore((s) => s.updateCurrentUser)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FacultyProfileFormValues>({
    resolver: zodResolver(facultyProfileSchema),
    defaultValues: {
      name: currentUser?.name ?? '',
      email: currentUser?.email ?? '',
      mobile: currentUser?.mobile ?? '',
      designation: currentUser?.designation ?? '',
      bio: currentUser?.bio ?? '',
    },
  })

  async function onSubmit(values: FacultyProfileFormValues) {
    await new Promise((r) => setTimeout(r, 500))
    updateCurrentUser({ name: values.name, mobile: values.mobile })
    toast.success('Profile updated successfully')
  }

  if (!currentUser) return null

  return (
    <PageContainer>
      <PageHeader title="My Profile" description="Manage your personal and professional information." />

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
            <GraduationCap className="ui-dropdown-item-icon" /> {currentUser.designation}
          </span>
          <div className="ui-table-actions">
            {currentUser.specialization.map((spec) => (
              <Badge key={spec} tone="brand">
                {spec}
              </Badge>
            ))}
          </div>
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
        <div className="form-row" data-cols="2">
          <FormField label="Mobile number" error={errors.mobile?.message}>
            <Input invalid={!!errors.mobile} {...register('mobile')} />
          </FormField>
          <FormField label="Designation" required error={errors.designation?.message}>
            <Input invalid={!!errors.designation} {...register('designation')} />
          </FormField>
        </div>
        <FormField label="Bio">
          <Textarea {...register('bio')} />
        </FormField>

        <div className="card-footer">
          <span className="text-caption">Changes are saved locally for this demo.</span>
          <Button type="submit" loading={isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
