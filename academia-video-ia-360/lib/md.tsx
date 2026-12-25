import { Fragment, type ReactNode } from "react";

function inline(s: string, k = 0): ReactNode[] {
  const out: ReactNode[] = []; let rest = s; let n = 0;
  const re = /(\*\*(.+?)\*\*)|(\*(?!\s)(.+?)(?<!\s)\*)|(`(.+?)`)/;
  while (rest) {
    const m = re.exec(rest);
    if (!m) { out.push(rest); break; }
    if (m.index > 0) out.push(rest.slice(0, m.index));
    if (m[2]) out.push(<strong key={`${k}-${n++}`}>{inline(m[2], n)}</strong>);
    else if (m[4]) out.push(<em key={`${k}-${n++}`}>{inline(m[4], n)}</em>);
    else out.push(<code key={`${k}-${n++}`}>{m[6]}</code>);
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

/** Renderizado mínimo y seguro de Markdown (React escapa todo el texto). */
export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = []; let i = 0, k = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i++; continue; }
    if (ln.startsWith("### ")) { out.push(<h3 key={k++}>{inline(ln.slice(4))}</h3>); i++; }
    else if (ln.startsWith("## ")) { out.push(<h2 key={k++}>{inline(ln.slice(3))}</h2>); i++; }
    else if (ln.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) { const c = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim()); if (!c.every((x) => /^-+$/.test(x))) rows.push(c); i++; }
      out.push(<table key={k++}><thead><tr>{rows[0].map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead><tbody>{rows.slice(1).map((r, j) => <tr key={j}>{r.map((c, l) => <td key={l}>{inline(c)}</td>)}</tr>)}</tbody></table>);
    } else if (ln.startsWith(">")) {
      const b: string[] = []; while (i < lines.length && lines[i].startsWith(">")) { b.push(lines[i].replace(/^>\s?/, "")); i++; }
      out.push(<blockquote key={k++}>{b.map((x, j) => <Fragment key={j}>{j > 0 && <br />}{inline(x)}</Fragment>)}</blockquote>);
    } else if (/^\d+\. /.test(ln)) {
      const it: string[] = []; while (i < lines.length && /^\d+\. /.test(lines[i])) { it.push(lines[i].replace(/^\d+\. /, "")); i++; }
      out.push(<ol key={k++}>{it.map((x, j) => <li key={j}>{inline(x)}</li>)}</ol>);
    } else if (ln.startsWith("- ")) {
      const it: string[] = []; while (i < lines.length && lines[i].startsWith("- ")) { it.push(lines[i].slice(2)); i++; }
      out.push(<ul key={k++}>{it.map((x, j) => <li key={j}>{inline(x)}</li>)}</ul>);
    } else {
      const b = [ln]; i++;
      while (i < lines.length && lines[i].trim() && !/^(#|\||>|- |\d+\. )/.test(lines[i])) { b.push(lines[i]); i++; }
      out.push(<p key={k++}>{inline(b.join(" "))}</p>);
    }
  }
  return <div className="prose-avia">{out}</div>;
}
