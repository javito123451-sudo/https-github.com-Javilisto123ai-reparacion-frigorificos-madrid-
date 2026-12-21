import "server-only";
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";

const NAVY = "#102B4E", GOLD = "#D8B66A", GRAY = "#65758B";

export interface CertData {
  code: string; studentName: string; courseTitle: string; lessonTitle?: string | null; scope: "course" | "lesson";
  percent: number; issuedAt: Date; verifyUrl: string;
}

/** Certificado PRIVADO de finalización. No es un título oficial ni acredita habilitación profesional. */
export function buildCertificatePdf(d: CertData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 0, info: { Title: `Certificado ${d.code}`, Author: "Academia Eléctrica 360" } });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c)); doc.on("end", () => resolve(Buffer.concat(chunks))); doc.on("error", reject);
    const W = doc.page.width, H = doc.page.height;
    doc.rect(0, 0, W, H).fill("#FFFFFF");
    doc.rect(0, 0, W, 110).fill(NAVY);
    doc.rect(0, 110, W, 5).fill(GOLD);
    const logo = path.join(process.cwd(), "assets/png/brand-logo-blanco.png");
    if (fs.existsSync(logo)) doc.image(logo, 40, 18, { width: 300 });
    doc.rect(24, 130, W - 48, H - 154).lineWidth(1.5).stroke(GOLD);
    doc.fillColor(GOLD).font("Helvetica-Bold").fontSize(12).text("CERTIFICADO DE FINALIZACIÓN", 0, 150, { align: "center", characterSpacing: 3 });
    doc.fillColor(GRAY).font("Helvetica").fontSize(13).text("Academia Eléctrica 360 certifica que", 0, 190, { align: "center" });
    doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(36).text(d.studentName, 60, 220, { align: "center", width: W - 120 });
    doc.fillColor(GRAY).font("Helvetica").fontSize(13).text(d.scope === "course" ? "ha completado satisfactoriamente el curso" : "ha completado satisfactoriamente la lección", 0, 285, { align: "center" });
    doc.fillColor(NAVY).font("Helvetica-Bold").fontSize(24).text(d.scope === "course" ? d.courseTitle : `${d.lessonTitle}`, 60, 312, { align: "center", width: W - 120 });
    if (d.scope === "lesson") doc.fillColor(GRAY).font("Helvetica").fontSize(12).text(`del curso «${d.courseTitle}»`, 0, 345, { align: "center" });
    doc.fillColor(NAVY).font("Helvetica").fontSize(12).text(`Calificación en la evaluación: ${d.percent.toFixed(0)} %  ·  Emitido el ${d.issuedAt.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}`, 0, 380, { align: "center" });
    doc.fillColor(GRAY).font("Helvetica").fontSize(9.5).text(`Código de verificación: ${d.code}  ·  ${d.verifyUrl}`, 0, 415, { align: "center" });
    doc.fillColor(GRAY).fontSize(8.5).text("Certificado privado de finalización de una formación teórica. No constituye título oficial, no acredita centro de formación homologado y no habilita para ejercer ni trabajar en instalaciones eléctricas.", 70, H - 62, { align: "center", width: W - 140 });
    doc.end();
  });
}
