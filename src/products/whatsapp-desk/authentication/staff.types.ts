import type { staffAccounts } from '@/core/database/schema';

export type StaffAccount = typeof staffAccounts.$inferSelect;
export type StaffRole = StaffAccount['role'];

/** The signed-in person. Never contains the password hash. */
export type StaffMember = Pick<StaffAccount, 'id' | 'email' | 'name' | 'role' | 'clinicId' | 'mustChangePassword'>;
