import { Controller, useForm } from 'react-hook-form'
import { ShieldCheck } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAdminSettingsStore, type AdminSettings } from '@/stores/useAdminSettingsStore'
import { toast } from '@/utils/toast'

const PERMISSION_MATRIX: { area: string; student: boolean; faculty: boolean; admin: boolean; superadmin: boolean }[] = [
  { area: 'View courses & syllabus', student: true, faculty: true, admin: true, superadmin: true },
  { area: 'Attempt tests & challenges', student: true, faculty: false, admin: false, superadmin: false },
  { area: 'Create & edit questions', student: false, faculty: true, admin: true, superadmin: true },
  { area: 'Approve content & questions', student: false, faculty: false, admin: true, superadmin: true },
  { area: 'Manage users & roles', student: false, faculty: false, admin: true, superadmin: true },
  { area: 'Manage platform settings', student: false, faculty: false, admin: false, superadmin: true },
]

export function AdminSettingsPage() {
  const settings = useAdminSettingsStore((s) => s.settings)
  const updateSettings = useAdminSettingsStore((s) => s.updateSettings)

  const { register, control, handleSubmit, formState: { isSubmitting } } = useForm<AdminSettings>({ defaultValues: settings })

  async function onSubmit(values: AdminSettings) {
    await new Promise((r) => setTimeout(r, 400))
    updateSettings(values)
    toast.success('Settings updated successfully')
  }

  return (
    <PageContainer>
      <PageHeader title="Platform Settings" description="Configure institution details, examination defaults and permissions." />

      <form className="dashboard-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <p className="card-title">Institution Details</p>
        <div className="form-row" data-cols="2">
          <FormField label="Institution name">
            <Input {...register('institutionName')} />
          </FormField>
          <FormField label="Support email">
            <Input type="email" {...register('supportEmail')} />
          </FormField>
        </div>
        <FormField label="Support phone">
          <Input {...register('supportPhone')} />
        </FormField>

        <p className="card-title">Examination Defaults</p>
        <div className="form-row" data-cols="2">
          <FormField label="Default negative marking fraction" hint="Applied to new tests unless overridden">
            <Input type="number" step="any" {...register('defaultNegativeMarking')} />
          </FormField>
          <FormField label="Default attempt limit">
            <Input type="number" {...register('defaultAttemptLimit')} />
          </FormField>
        </div>

        <p className="card-title">Platform Preferences</p>
        <div className="form-section">
          <label className="checkbox-row">
            <Controller name="autoApproveQuestions" control={control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
            <span className="text-body">Auto-approve questions submitted by senior faculty</span>
          </label>
          <label className="checkbox-row">
            <Controller name="allowDailyChallenges" control={control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
            <span className="text-body">Enable daily challenges platform-wide</span>
          </label>
          <label className="checkbox-row">
            <Controller name="emailNotifications" control={control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
            <span className="text-body">Send email notifications to students</span>
          </label>
          <label className="checkbox-row">
            <Controller name="smsNotifications" control={control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
            <span className="text-body">Send SMS notifications for test reminders</span>
          </label>
          <label className="checkbox-row">
            <Controller name="maintenanceMode" control={control} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />} />
            <span className="text-body">Maintenance mode (shows a banner to all students)</span>
          </label>
        </div>

        <div className="card-footer">
          <span className="text-caption">Changes apply platform-wide for this demo environment.</span>
          <Button type="submit" loading={isSubmitting}>
            Save Settings
          </Button>
        </div>
      </form>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Role Permissions</p>
          <ShieldCheck className="dashboard-card-icon" />
        </div>
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Area</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Faculty</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>Super Admin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSION_MATRIX.map((row) => (
                <TableRow key={row.area}>
                  <TableCell>{row.area}</TableCell>
                  <TableCell>{row.student ? 'Yes' : '—'}</TableCell>
                  <TableCell>{row.faculty ? 'Yes' : '—'}</TableCell>
                  <TableCell>{row.admin ? 'Yes' : '—'}</TableCell>
                  <TableCell>{row.superadmin ? 'Yes' : '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </PageContainer>
  )
}
