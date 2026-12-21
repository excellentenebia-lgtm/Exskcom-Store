import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";

export const metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const { supabase } = await requireStoreOwner();
  const [{ data: products, error }, { count: total }] = await Promise.all([
    supabase.from("products").select("id,name,slug,current_price_kobo,status,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("products").select("id", { count: "exact", head: true })
  ]);
  return <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Catalogue management</p><h1 className="mt-2 text-3xl font-black">Products<span className="text-[#a12b50]">.</span></h1><p className="mt-2 text-sm text-[#88747c]">{total ?? 0} products in your catalogue</p></div><Link href="/admin/products/new" className="inline-flex min-h-11 items-center rounded-sm bg-[#761635] px-5 text-sm font-bold text-white">＋ Add product</Link></div>
    <div className="mt-7 overflow-hidden rounded-sm border border-[#eadfe3] bg-white">
      {error ? <p className="p-6 text-sm text-red-700">Products could not be loaded. Please refresh and try again.</p> : !products?.length ? <div className="p-8"><p className="font-bold">Your catalogue is empty.</p><p className="mt-2 text-sm text-[#88747c]">Add a digital product to begin.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-[#faf6f7] text-[10px] uppercase tracking-wider text-[#8c747d]"><tr><th className="px-5 py-4">Product</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4">Action</th></tr></thead><tbody className="divide-y divide-[#f0e8eb]">{products.map((product) => <tr key={product.id}><td className="px-5 py-4"><p className="font-bold text-[#34202a]">{product.name}</p><p className="mt-1 text-xs text-[#98858c]">/{product.slug}</p></td><td className="px-5 py-4 font-semibold">₦{(product.current_price_kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 })}</td><td className="px-5 py-4"><span className="rounded-sm bg-[#f8edf1] px-2.5 py-1 text-[10px] font-black uppercase text-[#8a2445]">{product.status}</span></td><td className="px-5 py-4 text-xs text-[#88747c]">{new Date(product.created_at).toLocaleDateString("en-NG")}</td><td className="px-5 py-4"><Link href={"/admin/products/" + product.id + "/edit"} className="font-bold text-[#8a2445]">Edit ↗</Link></td></tr>)}</tbody></table></div>}
    </div>
    <p className="mt-4 text-xs text-[#98858c]">Product editing, file replacement and archiving will be added as the next catalogue workflow.</p>
  </main>;
}
