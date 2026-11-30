import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore({ name: "lapak", consistency: "strong" });
  const h = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (req.method === "GET") {
    const { blobs } = await store.list();
    const produk = [], hari = [];
    await Promise.all(blobs.map(async (b) => {
      const v = await store.get(b.key, { type: "json" });
      if (!v) return;
      if (b.key.startsWith("produk/")) produk.push(v);
      else if (b.key.startsWith("hari/")) hari.push(v);
    }));
    return new Response(JSON.stringify({ ok: true, produk, hari }), { headers: h });
  }
  if (req.method === "POST") {
    const b = await req.json();
    const key = b.c + "/" + b.id;
    if (b.op === "set") await store.setJSON(key, b.data);
    else if (b.op === "del") await store.delete(key);
    return new Response(JSON.stringify({ ok: true }), { headers: h });
  }
  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/data" };
