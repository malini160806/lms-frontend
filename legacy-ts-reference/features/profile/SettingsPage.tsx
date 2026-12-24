import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { Check, LogOut, Monitor, Moon, Sun } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { FormField } from '@/components/forms/FormField'
import { PasswordInput } from '@/components/forms/PasswordInput'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  ConfirmationDialog,
} from '@/components/common/ConfirmationDialog'
import { changePasswordSchema, type ChangePasswordFormValues } from '@/schemas/profile'
import { useAuthStore } from '@/stores/useAuthStore'
import { usePreferenceStore } from '@/stores/usePreferenceStore'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'
import type { NotificationPreferences } from '@/types'

const NOTIFICATION_LABELS: Record<keyof NotificationPreferences, string> = {
  courseAnnouncements: 'Course announcements',
  newStudyMaterial: 'New study material',
  upcomingTests: 'Upcoming tests',
  testResults: 'Test results',
  dailyChallengeReminders: 'Daily challenge reminders',
  facultyAnnouncements: 'Faculty announcements',
  feedbackResponses: 'Feedback responses',
}

export function SettingsPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const logout = useAuthStore((s) => s.logout)
  const theme = usePreferenceStore((s) => s.theme)
  const setTheme = usePreferenceStore((s) => s.setTheme)
  const reducedMotion = usePreferenceStore((s) => s.reducedMotion)
  const setReducedMotion = usePreferenceStore((s) => s.setReducedMotion)
  const getNotificationPrefs = usePreferenceStore((s) => s.getNotificationPrefs)
  const setNotificationPrefs = usePreferenceStore((s) => s.setNotificationPrefs)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

  const userId = currentUser?.id ?? 'student-1'
  const notificationPrefs = getNotificationPrefs(userId)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  async function onChangePassword() {
    await new Promise((r) => setTimeout(r, 600))
    toast.success('Password changed successfully')
    reset()
  }

  function toggleNotificationPref(key: keyof NotificationPreferences) {
    setNotificationPrefs(userId, { ...notificationPrefs, [key]: !notificationPrefs[key] })
  }

  return (
    <PageContainer>
      <PageHeader title="Settings" description="Manage appearance, notifications and account security." />

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Appearance</p>
        </div>
        <div className="theme-option-grid">
          {(['light', 'dark', 'system'] as const).map((option) => (
            <button
              key={option}
              type="button"
              className="theme-option-card"
              data-selected={theme === option ? 'true' : undefined}
              onClick={() => setTheme(option)}
            >
              <div className="theme-option-preview" data-theme-swatch={option} />
              <span className="table-toolbar-filters">
                {option === 'light' && <Sun className="ui-dropdown-item-icon" />}
                {option === 'dark' && <Moon className="ui-dropdown-item-icon" />}
                {option === 'system' && <Monitor className="ui-dropdown-item-icon" />}
                {option.charAt(0).toUpperCase() + option.slice(1)}
                {theme === option && <Check className="ui-dropdown-item-icon" />}
              </span>
            </button>
          ))}
        </div>
        <div className="settings-row">
          <div>
            <p className="settings-row-label">Reduce motion</p>
            <p className="settings-row-description">Minimize animations throughout the platform.</p>
          </div>
          <Switch checked={reducedMotion} onCheckedChange={setReducedMotion} />
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Notification Preferences</p>
        </div>
        {(Object.keys(NOTIFICATION_LABELS) as (keyof NotificationPreferences)[]).map((key) => (
          <div className="settings-row" key={key}>
            <p className="settings-row-label">{NOTIFICATION_LABELS[key]}</p>
            <Switch checked={notificationPrefs[key]} onCheckedChange={() => toggleNotificationPref(key)} />
          </div>
        ))}
      </div>

      <form className="dashboard-card" onSubmit={handleSubmit(onChangePassword)} noValidate>
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Change Password</p>
        </div>
        <FormField label="Current password" required error={errors.currentPassword?.message}>
          <PasswordInput invalid={!!errors.currentPassword} {...register('currentPassword')} />
        </FormField>
        <div className="form-row" data-cols="2">
          <FormField label="New password" required error={errors.newPassword?.message}>
            <PasswordInput invalid={!!errors.newPassword} {...register('newPassword')} />
          </FormField>
          <FormField label="Confirm new password" required error={errors.confirmPassword?.message}>
            <PasswordInput invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
          </FormField>
        </div>
        <div className="card-footer">
          <span />
          <Button type="submit" loading={isSubmitting}>
            Update Password
          </Button>
        </div>
      </form>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Account</p>
        </div>
        <div className="settings-row">
          <div>
            <p className="settings-row-label">Log out of your account</p>
            <p className="settings-row-description">You will need to log in again to access your account.</p>
          </div>
          <Button variant="danger" onClick={() => setLogoutDialogOpen(true)}>
            <LogOut className="ui-button-icon" />
            Logout
          </Button>
        </div>
      </div>

      <ConfirmationDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        title="Log out?"
        description="Are you sure you want to log out of your account?"
        confirmLabel="Log out"
        onConfirm={() => {
          logout()
          navigate(ROUTES.login)
        }}
      />
    </PageContainer>
  )
}
