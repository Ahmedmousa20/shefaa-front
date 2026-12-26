import { UserRole } from '@/enums/user-role.enum';

// The answer of the login and register end points (TokenModel in the API)
export interface TokenModel {
  token: string;
  refreshToken?: string;
  expiration: string;
  doctorId: number;
  role: UserRole;
  displayName: string;
  slug: string;
  specialtyName?: string;
  specialtyNameAr?: string;
}
