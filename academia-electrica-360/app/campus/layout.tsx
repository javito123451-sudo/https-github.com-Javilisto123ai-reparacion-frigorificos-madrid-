import { requireUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { CampusNav } from "@/components/campus/Nav";
import { Notice } from "@/components/ui";

export default async function CampusLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen">
      <CampusNav user={user} staff={isStaff(user.role)} />
      <main id="contenido" className="lg:pl-72">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          {isStaff(user.role) && <div className="mb-4"><Notice tone="info">Estás en el campus como <strong>{user.role}</strong>. Tus respuestas a cuestionarios se corrigen en modo vista previa y no se registran.</Notice></div>}
          {children}
        </div>
      </main>
    </div>
  );
}
