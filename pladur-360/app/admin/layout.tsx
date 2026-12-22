import Shell from "@/components/Shell";
import { requirePageUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser(["administrador", "profesor"]);
  const nav = [
    { href: "/admin", label: "Resumen" }, { href: "/admin/contenidos", label: "Cursos, módulos y lecciones" },
    { href: "/admin/calificaciones", label: "Calificaciones" }, { href: "/admin/sistemas", label: "Fichas de sistema" },
    ...(user.role === "administrador" ? [{ href: "/admin/alumnos", label: "Alumnos y matrículas" }, { href: "/admin/certificados", label: "Certificados" }, { href: "/admin/hotmart", label: "Hotmart" }] : []),
  ];
  return <Shell user={user} admin nav={nav}>{children}</Shell>;
}
