/** Roles y permisos. Todo acceso a datos protegidos se comprueba en el SERVIDOR con estas reglas. */
export type Role = "admin" | "profesor" | "alumno";

export const PERMISSIONS = {
  "content.manage": ["admin", "profesor"],
  "students.read": ["admin", "profesor"],
  "results.read": ["admin", "profesor"],
  "certificates.manage": ["admin"],
  "users.manage": ["admin"],
  "hotmart.manage": ["admin"],
  "audit.read": ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | undefined | null, perm: Permission): boolean {
  return !!role && (PERMISSIONS[perm] as readonly string[]).includes(role);
}
export const isStaff = (role: Role | undefined | null) => role === "admin" || role === "profesor";
