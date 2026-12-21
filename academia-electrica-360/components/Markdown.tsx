import type { ReactNode } from "react";

/** Renderizador de Markdown mínimo y SEGURO (no usa dangerouslySetInnerHTML): títulos, listas, tablas, citas, imágenes locales, negritas y cursivas. */
function inline(t: string, key = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    const s = m[0];
    if (s.startsWith("**")) out.push(<strong key={key + i}>{inline(s.slice(2, -2), key + i)}</strong>);
    else if (s.startsWith("`")) out.push(<code key={key + i}>{s.slice(1, -1)}</code>);
    else if (s.startsWith("[")) {
      const mm = /\[([^\]]+)\]\(([^)]+)\)/.exec(s)!;
      const href = /^(https?:\/\/|\/)/.test(mm[2]) ? mm[2] : "#";
      out.push(<a key={key + i} href={href} className="text-navy-600 underline" rel="noopener noreferrer">{mm[1]}</a>);
    } else out.push(<em key={key + i}>{s.slice(1, -1)}</em>);
    last = m.index + s.length; i++;
  }
  if (last < t.length) out.push(t.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const lines = source.split("\n");
  const els: ReactNode[] = [];
  let i = 0, k = 0;
  const safeSrc = (s: string) => (/^\/(illustrations|brand)\/[\w.\-/]+$/.test(s) ? s : "");
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i++; continue; }
    const img = /^!\[(.*?)\]\((.*?)\)\s*$/.exec(ln.trim());
    if (img) { const src = safeSrc(img[2]); if (src) els.push(<figure key={k++}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={img[1]} loading="lazy" /><figcaption className="-mt-2 mb-3 text-center text-xs text-slate">{img[1]}</figcaption></figure>); i++; continue; }
    if (ln.startsWith("### ")) { els.push(<h3 key={k++}>{inline(ln.slice(4))}</h3>); i++; continue; }
    if (ln.startsWith("## ")) { els.push(<h2 key={k++}>{inline(ln.slice(3))}</h2>); i++; continue; }
    if (ln.startsWith("# ")) { els.push(<h2 key={k++}>{inline(ln.slice(2))}</h2>); i++; continue; }
    if (ln.startsWith(">")) { const b: string[] = []; while (i < lines.length && lines[i].startsWith(">")) b.push(lines[i++].replace(/^>\s?/, "")); els.push(<blockquote key={k++}>{inline(b.join(" "))}</blockquote>); continue; }
    if (ln.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) { if (!/^\|[\s\-|:]+\|$/.test(lines[i])) rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim())); i++; }
      els.push(<div key={k++} className="overflow-x-auto"><table><thead><tr>{rows[0].map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead><tbody>{rows.slice(1).map((r, a) => <tr key={a}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }
    if (/^(\d+\.|-) /.test(ln)) {
      const ordered = /^\d+\./.test(ln); const items: string[] = [];
      while (i < lines.length && /^(\d+\.|-) /.test(lines[i])) items.push(lines[i++].replace(/^(\d+\.|-) /, ""));
      const kids = items.map((t, j) => <li key={j}>{inline(t)}</li>);
      els.push(ordered ? <ol key={k++}>{kids}</ol> : <ul key={k++}>{kids}</ul>); continue;
    }
    const p: string[] = [ln]; i++;
    while (i < lines.length && lines[i].trim() && !/^(#|>|\||!\[|\d+\. |- )/.test(lines[i])) p.push(lines[i++]);
    els.push(<p key={k++}>{inline(p.join(" "))}</p>);
  }
  return <div className="prose-ae">{els}</div>;
}
