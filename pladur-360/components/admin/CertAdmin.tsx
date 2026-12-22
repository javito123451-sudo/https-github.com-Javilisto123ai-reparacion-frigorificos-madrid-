"use client";
import { useRouter } from "next/navigation";
import { call } from "./api";
export default function CertAdmin({ rows }: { rows: any[] }) {
  const r = useRouter();
  return (<div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="py-1">Código</th><th>Alumno</th><th>Módulo</th><th>Nota</th><th>Emitido</th><th></th></tr></thead>
    <tbody>{rows.map((c) => (<tr key={c.id} className="border-b border-slate-100"><td className="py-1.5 font-mono">{c.code}</td><td>{c.name}</td><td>{c.title}</td><td>{Number(c.score_pct)}%</td><td>{new Date(c.issued_at).toLocaleDateString("es-ES")}</td>
      <td><button className="btn btn-ghost py-1" onClick={async () => { await call("PATCH", `/api/admin/certificates/${c.id}`, { revoked: !c.revoked }); r.refresh(); }}>{c.revoked ? "Restaurar" : "Revocar"}</button></td></tr>))}</tbody></table>{!rows.length && <p className="text-sm text-slate-500">Aún no se ha emitido ningún certificado.</p>}</div>);
}
