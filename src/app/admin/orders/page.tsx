import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";

export const metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const { supabase } = await requireStoreOwner();
  const [{ data: orders, error }, { count: total }, { count: paid }, { count: pending }] = await Promise.all([
    supabase.from("orders").select("id,order_number,customer_id,total_kobo,status,currency,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid"),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending")
  ]);
  return <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Commerce operations</p><h1 className="mt-2 text-3xl font-black">Orders<span className="text-[#a12b50]">.</span></h1><p className="mt-2 text-sm text-[#88747c]">Review customer purchases and their payment status.</p>
    <div className="mt-7 grid gap-3 sm:grid-cols-3">{[{label:"All orders",value:total},{label:"Paid",value:paid},{label:"Pending",value:pending}].map((item)=><div key={item.label} className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">{item.label}</p><p className="mt-2 text-2xl font-black">{item.value ?? "—"}</p></div>)}</div>
    <div className="mt-5 overflow-hidden rounded-sm border border-[#eadfe3] bg-white">
      {error ? <p className="p-6 text-sm text-red-700">Orders could not be loaded. Check the owner read permissions and refresh.</p> : !orders?.length ? <div className="p-8"><p className="font-bold">No orders have been recorded yet.</p><p className="mt-2 text-sm text-[#88747c]">New customer purchases will appear here after checkout is connected.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-[#faf6f7] text-[10px] uppercase tracking-wider text-[#8c747d]"><tr><th className="px-5 py-4">Order</th><th className="px-5 py-4">Customer reference</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Date</th></tr></thead><tbody className="divide-y divide-[#f0e8eb]">{orders.map((order)=><tr key={order.id}><td className="px-5 py-4 font-bold"><Link href={"/admin/orders/" + order.id} className="text-[#8a2445] hover:underline">{order.order_number} ↗</Link></td><td className="px-5 py-4 font-mono text-xs text-[#88747c]">{order.customer_id.slice(0,8)}…</td><td className="px-5 py-4 font-bold">{new Intl.NumberFormat("en", { style: "currency", currency: order.currency.trim(), maximumFractionDigits: 2 }).format(order.total_kobo / 100)}</td><td className="px-5 py-4"><span className="rounded-sm bg-[#f8edf1] px-2.5 py-1 text-[10px] font-black uppercase text-[#8a2445]">{order.status.replaceAll("_"," ")}</span></td><td className="px-5 py-4 text-xs text-[#88747c]">{new Date(order.created_at).toLocaleDateString("en-NG")}</td></tr>)}</tbody></table></div>}
    </div>
  </main>;
}
