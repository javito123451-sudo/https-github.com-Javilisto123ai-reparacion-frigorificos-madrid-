import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Academia Eléctrica 360 · Comprende. Aprende. Domina la electricidad.", template: "%s · Academia Eléctrica 360" },
  description: "Campus virtual de formación eléctrica con laboratorio virtual, evaluaciones y seguimiento del progreso. Formación teórica; no acredita habilitación profesional.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#102B4E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-gold focus:px-3 focus:py-2">Saltar al contenido</a>
        {children}
      </body>
    </html>
  );
}
