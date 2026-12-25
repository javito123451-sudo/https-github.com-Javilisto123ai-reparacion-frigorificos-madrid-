import { api, body, intId, bad, str } from "@/lib/api";
import { q } from "@/lib/db";
export const PUT = api<{ id: string }>({ roles: ["admin"] }, async (req, _u, { id }) => {
  const b = await body(req);
  let price: number | null = null;
  if (b.price_eur !== null && b.price_eur !== "" && b.price_eur !== undefined) {
    price = Number(b.price_eur);
    if (!Number.isFinite(price) || price < 0 || price > 100000) throw bad("Precio no válido");
  }
  await q("UPDATE courses SET price_eur=$1, price_note=$2, title=$3, summary=$4, hotmart_product_name=$5 WHERE id=$6",
    [price, typeof b.price_note === "string" ? b.price_note.slice(0, 300) : "", str(b.title, "Título", 150), typeof b.summary === "string" ? b.summary.slice(0, 500) : "", typeof b.hotmart_product_name === "string" ? b.hotmart_product_name.slice(0, 150) : "", intId(id)]);
  return { ok: true };
});
