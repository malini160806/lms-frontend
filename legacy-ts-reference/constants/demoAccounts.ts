import type { Role } from '@/types'

export interface DemoAccount {
  role: Role
  label: string
  email: string
  password: string
  description: string
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'student',
    label: 'Student',
    email: 'arun.kumar1@ccube.edu',
    password: 'Student@123',
    description: 'GATE CE 2026 aspirant — Morning Batch',
  },
  {
    role: 'faculty',
    label: 'Faculty',
    email: 'ramesh.chandran@ccube.edu',
    password: 'Faculty@123',
    description: 'Senior Faculty — Structural Engineering',
  },
  {
    role: 'admin',
    label: 'Admin',
    email: 'admin@ccube.edu',
    password: 'Admin@123',
    description: 'Platform Super Administrator',
  },
]
