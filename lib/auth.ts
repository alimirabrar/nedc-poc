import type { ModuleId } from "./store";
import type { Role } from "./types";

export type AppRole = "employee" | "manager" | "hr" | "superadmin";

export interface AuthUser {
  id: string;
  email: string;
  nameEn: string;
  nameAr: string;
  titleEn: string;
  appRole: AppRole;
  personaRole: Role;
  employeeId: string;
  allowedModules: ModuleId[];
}

export function canAccessModule(user: AuthUser | null, mod: ModuleId): boolean {
  if (!user) return false;
  return user.allowedModules.includes(mod);
}
