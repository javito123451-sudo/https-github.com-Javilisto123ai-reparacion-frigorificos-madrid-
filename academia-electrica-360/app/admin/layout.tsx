import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePermission("content.manage");
  const items = [
    { href: "/admin", label: "Resumen", icon: "home" },
    { href: "/admin/cursos", label: "Cursos y contenidos", icon: "book" },
    { href: "/admin/alumnos", label: "Alumnos y progreso", icon: "users" },
    { href: "/admin/resultados", label: "Resultados", icon: "exam" },
    ...(can(user.role, "certificates.manage") ? [{ href: "/admin/certificados", label: "Certificados", icon: "cert" }] : []),
    ...(can(user.role, "users.manage") ? [{ href: "/admin/usuarios", label: "Usuarios y roles", icon: "user" }] : []),
    ...(can(user.role, "hotmart.manage") ? [{ href: "/admin/hotmart", label: "Hotmart", icon: "download" }] : []),
    ...(can(user.role, "audit.read") ? [{ href: "/admin/auditoria", label: "Registro de eventos", icon: "list" }] : []),
  ];
  return (<div className="min-h-screen"><AdminNav user={user} items={items} /><main id="contenido" className="lg:pl-64"><div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</div></main></div>);
}
