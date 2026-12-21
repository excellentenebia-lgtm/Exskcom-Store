import { requireStoreOwner } from "@/lib/auth/require-owner";
import { createPromoter, createPromoterLink } from "@/app/admin/actions";

type PromoterLinkRow = { id: string; code: string; status: string; promoters: { full_name: string } | { full_name: string }[] | null; products: { name: string } | { name: string }[] | null; promoter_clicks: { count: number }[] };

export const dynamic = "force-dynamic";
const input = "w-full rounded-sm border border-[#e7dce0] bg-white px-3 py-3 text-sm outline-none focus:border-[#a12b50]";

export default async function PromotersPage({ searchParams }: { searchParams: Promise<{ created?: string; linkCreated?: string; error?: string }> }) {
  const [{ supabase }, params] = await Promise.all([requireStoreOwner(), searchParams]);
  const [{ data: promoters }, { data: links }, { data: products }, { count: clicks }, { data: commissions }] = await Promise.all([
    supabase.from("promoters").select("id,full_name,contact_email,contact_phone,status,created_at").order("created_at", { ascending: false }),
    supabase.from("promoter_links").select("id,code,status,created_at,promoters(full_name),products(name),promoter_clicks(count)").order("created_at", { ascending: false }),
    supabase.from("products").select("id,name").eq("status", "published").order("name"),
    supabase.from("promoter_clicks").select("id", { count: "exact", head: true }),
    supabase.from("promoter_commissions").select("id,promoter_id,amount_kobo,status,currency")
  ]);
  const commissionTotal = (commissions || []).filter(c => c.status !== "void").reduce((sum, c) => sum + Number(c.amount_kobo || 0), 0);
  const errorText = params.error ? "The request could not be completed. Check the details and try again." : "";
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://exskcom-store-exskcom-store.vercel.app";
  return <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Manual promoter programme</p>
    <h1 className="mt-2 text-3xl font-black">Promoters<span className="text-[#a12b50]">.</span></h1>
    <p className="mt-2 text-sm text-[#88747c]">Create promoter records, issue unique product links and monitor tracked visits.</p>
    {params.created && <p className="mt-5 border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Promoter created.</p>}
    {params.linkCreated && <p className="mt-5 border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Promotional link created.</p>}
    {errorText && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{errorText}</p>}
    <div className="mt-7 grid gap-3 sm:grid-cols-3">
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Promoters</p><p className="mt-2 text-3xl font-black">{promoters?.length ?? 0}</p></div>
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Issued links</p><p className="mt-2 text-3xl font-black">{links?.length ?? 0}</p></div>
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Tracked clicks</p><p className="mt-2 text-3xl font-black">{clicks ?? 0}</p></div>
    </div>
    <div className="mt-5 grid gap-4 lg:grid-cols-2">
      <form action={createPromoter} className="grid content-start gap-3 rounded-sm border border-[#eadfe3] bg-white p-5">
        <h2 className="text-lg font-black">Add a promoter</h2>
        <input name="full_name" required minLength={2} maxLength={160} placeholder="Promoter full name" className={input} />
        <input name="contact_email" type="email" placeholder="Email (optional)" className={input} />
        <input name="contact_phone" placeholder="Phone (optional)" maxLength={40} className={input} />
        <textarea name="notes" rows={2} placeholder="Internal notes (optional)" maxLength={1000} className={input} />
        <button className="min-h-11 rounded-sm bg-[#761635] px-4 text-sm font-bold text-white">Create promoter</button>
      </form>
      <form action={createPromoterLink} className="grid content-start gap-3 rounded-sm border border-[#eadfe3] bg-white p-5">
        <h2 className="text-lg font-black">Create a product link</h2>
        <select name="promoter_id" required className={input}><option value="">Choose promoter</option>{(promoters || []).filter(p => p.status === "active").map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
        <select name="product_id" required className={input}><option value="">Choose published product</option>{(products || []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <p className="text-xs leading-5 text-[#98858c]">Each link has its own tracking code. Only active promoters and published products can be linked.</p>
        <button disabled={!promoters?.some(p => p.status === "active") || !products?.length} className="min-h-11 rounded-sm bg-[#761635] px-4 text-sm font-bold text-white disabled:opacity-40">Generate promotional link</button>
      </form>
    </div>
    <section className="mt-5 rounded-sm border border-[#eadfe3] bg-white p-5">
      <h2 className="text-lg font-black">Promotional links</h2>
      {!links?.length ? <p className="mt-4 rounded-sm bg-[#faf7f8] p-4 text-sm text-[#88747c]">No links created yet.</p> : <div className="mt-4 divide-y divide-[#f0e8eb]">{links.map((link: PromoterLinkRow) => <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="text-sm font-bold">{(Array.isArray(link.promoters) ? link.promoters[0]?.full_name : link.promoters?.full_name) || "Promoter"} · {(Array.isArray(link.products) ? link.products[0]?.name : link.products?.name) || "Product"}</p><p className="mt-1 break-all font-mono text-xs text-[#8b747d]">{origin}/r/{link.code}</p></div><div className="flex items-center gap-3"><span className="text-xs font-bold text-[#806b73]">{link.promoter_clicks?.[0]?.count ?? 0} clicks</span><span className="rounded-sm bg-[#f8edf1] px-2 py-1 text-[10px] font-black uppercase text-[#8a2445]">{link.status}</span></div></div>)}</div>}
    </section>
    <section className="mt-5 rounded-sm border border-[#eadfe3] bg-white p-5">
      <h2 className="text-lg font-black">Promoter performance</h2>
      {!promoters?.length ? <p className="mt-3 text-sm text-[#88747c]">Add a promoter to begin tracking performance.</p> : <div className="mt-4 divide-y divide-[#f0e8eb]">{promoters.map(promoter => {
        const rows = (commissions || []).filter(c => c.promoter_id === promoter.id && c.status !== "void");
        const earned = rows.reduce((sum, c) => sum + Number(c.amount_kobo || 0), 0);
        return <div key={promoter.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="text-sm font-bold">{promoter.full_name}</p><p className="mt-1 text-xs text-[#88747c]">{promoter.contact_email || promoter.contact_phone || "No contact details"} · {rows.length} attributed commission record(s)</p></div><div className="text-right"><p className="text-sm font-black">₦{(earned / 100).toLocaleString("en-NG")}</p><p className="text-[10px] uppercase text-[#88747c]">Recorded commission</p></div></div>;
      })}</div>}
    </section>
    <p className="mt-4 text-xs text-[#98858c]">Commission totals reflect commission records already stored. Checkout attribution and automatic commission creation are not yet connected; do not treat these figures as complete sales reporting.</p>
  </main>;
}
