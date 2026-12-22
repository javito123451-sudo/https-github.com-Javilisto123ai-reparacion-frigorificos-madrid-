import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PLADUR 360 — Aprende a construir. Domina cada detalle.", template: "%s · PLADUR 360" },
  description: "Escuela digital especializada en sistemas de placa de yeso laminado (PYL) y construcción interior en seco.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#182B3A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-2">Saltar al contenido</a>
        {children}
      </body>
    </html>
  );
}
