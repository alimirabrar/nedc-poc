import type { ModuleId } from "./store";
import type { Role } from "./types";

export type AppRole = "employee" | "manager" | "hr" | "superadmin";

export interface AuthUser {
  id: string;
  email: string;
  password: string;
  nameEn: string;
  nameAr: string;
  titleEn: string;
  appRole: AppRole;
  personaRole: Role;
  employeeId: string;
  allowedModules: ModuleId[];
}

export const AUTH_USERS: AuthUser[] = [
  {
    id: "USR-EMP-01",
    email: "salim.harthy@nedc.om",
    password: "Nedc@2026",
    nameEn: "Eng. Salim Al-Harthy",
    nameAr: "م. سالم الحارثي",
    titleEn: "Senior Distribution Engineer (Employee)",
    appRole: "employee",
    personaRole: "employee",
    employeeId: "E10231",
    allowedModules: ["ess", "learning"],
  },
  {
    id: "USR-MGR-02",
    email: "khalid.hinai@nedc.om",
    password: "Manager@2026",
    nameEn: "Khalid Al-Hinai",
    nameAr: "خالد الهنائي",
    titleEn: "Line Manager - Distribution Operations",
    appRole: "manager",
    personaRole: "manager",
    employeeId: "E20015",
    allowedModules: ["ess", "learning", "manager", "analytics"],
  },
  {
    id: "USR-HR-03",
    email: "aisha.busaidi@nedc.om",
    password: "Hr@2026",
    nameEn: "Aisha Al-Busaidi",
    nameAr: "عائشة البوسعيدية",
    titleEn: "HR Operations Specialist",
    appRole: "hr",
    personaRole: "hr",
    employeeId: "E30007",
    allowedModules: ["ess", "learning", "talent", "interviews", "manager", "lifecycle", "analytics"],
  },
  {
    id: "USR-ADMIN-04",
    email: "admin@nedc.om",
    password: "Admin@2026",
    nameEn: "Super Administrator",
    nameAr: "مدير النظام الأعلى",
    titleEn: "Super Admin · Full Platform Control",
    appRole: "superadmin",
    personaRole: "executive",
    employeeId: "E40001",
    allowedModules: ["ess", "talent", "interviews", "manager", "lifecycle", "analytics", "learning", "integrations"],
  },
];

export function authenticateUser(email: string, password: string): AuthUser | null {
  const cleanEmail = email.trim().toLowerCase();
  return (
    AUTH_USERS.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    ) || null
  );
}

export function canAccessModule(user: AuthUser | null, mod: ModuleId): boolean {
  if (!user) return false;
  return user.allowedModules.includes(mod);
}
