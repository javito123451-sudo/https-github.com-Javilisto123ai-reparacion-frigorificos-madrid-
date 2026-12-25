import type { Metadata, Viewport } from "next";
import "@fontsource/chakra-petch/500.css";
import "@fontsource/chakra-petch/600.css";
import "@fontsource/chakra-petch/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Academia Vídeo IA 360 · Imagina. Describe. Crea vídeo con IA.", template: "%s · Academia Vídeo IA 360" },
  description: "Aprende a crear vídeos con IA a partir de prompts: método, laboratorio práctico y ruleta de retos.",
  icons: { icon: "/brand/isotipo.svg" },
};
export const viewport: Viewport = { themeColor: "#070C15", width: "device-width", initialScale: 1 };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-cyan focus:px-3 focus:py-2 focus:text-black">Saltar al contenido</a>
        {children}
      </body>
    </html>
  );
}
