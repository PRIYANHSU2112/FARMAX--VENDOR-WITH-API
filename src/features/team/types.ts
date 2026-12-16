import type { IsoDateTime } from '@/api/types';
import type { VendorRole } from '@/config/screens';

/* vendor-service D-79 P4 (#112–116), through auth. */

/** GET /vendor/users (API #112). */
export interface VendorUser {
  userId: string;
  name: string;
  email: string | null;
  mobileMasked: string | null;
  role: VendorRole;
  mfa: 'ON' | 'OFF';
  status: 'ACTIVE' | 'INVITED' | 'DEACTIVATED';
  lastSeenAt: IsoDateTime | null;
}

export type Access = 'FULL' | 'READ' | 'NONE';

/** GET /vendor/roles/matrix (API #116). */
export interface RolesMatrix {
  modules: { key: string; label: string }[];
  access: Record<VendorRole, Record<string, Access>>;
}

