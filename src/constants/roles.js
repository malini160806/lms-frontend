export const ROLES = {
  STUDENT: 'STUDENT',
  EMPLOYEE: 'EMPLOYEE',
  ADMIN: 'ADMIN',
}

export const ROLE_HOME_ROUTE = {
  [ROLES.STUDENT]: '/app/home',
  [ROLES.EMPLOYEE]: '/admin/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
}
