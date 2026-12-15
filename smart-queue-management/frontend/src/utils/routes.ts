import type { Role } from '../types';

export function homeFor(role: Role): string {
  if (role === 'CUSTOMER') return '/customer';
  if (role === 'STAFF') return '/staff';
  return '/admin';
}
