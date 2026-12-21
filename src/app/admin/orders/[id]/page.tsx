import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStoreOwner } from "@/lib/auth/require-owner";

export const dynamic = "force-dynamic";

const money = (minor: number, currency: string) => {
  try { return new Intl.NumberFormat("en", { style: "currency", currency: currency.trim(), maximumFractionDigits: 2 }).format(minor / 100); }
  catch { return currency.trim() + " " + (minor / 100).toLocaleString("en"); }
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ supabase }, { id }] = await Promise.all([requireStoreOwner(), params]);
  const { data: order, error } = await supabase.from("orders").select("id,order_number,customer_id,currency,subtotal_kobo,discount_kobo,total_kobo,status,created_at,updated_at,base_currency,base_total_kobo,exchange_rate,exchange_rate_date").eq("id", id).maybeSingle();
  if (error || !order) notFound();
  const [{ data: items }, { data: payments }] = await Promise.all([
    supabase.from("order_items").select("id,product_name_snapshot,unit_price_kobo,quantity,commission_bps_snapshot,promoter_id,promoter_link_id,base_unit_price_kobo").eq("order_id", id),
    supabase.from("payments").select("id,provider,provider_reference,amount_kobo,currency,status,verified_at,created_at").eq("order_id", id).order("created_at", { ascending: false })
  ]);
  return <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
    <Link href="/admin/orders" className="text-sm font-semibold text-[#8a2445]">← Back to orders</Link>
    <p className="mt-8 text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Order record</p>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-black">{order.order_number}<span className="text-[#a12b50]">.</span></h1><span className="rounded-sm bg-[#f8edf1] px-3 py-2 text-[10px] font-black uppercase text-[#8a2445]">{order.status.replaceAll("_"," ")}</span></div>
    <p className="mt-2 text-sm text-[#88747c]">Created {new Date(order.created_at).toLocaleString("en")} · Customer reference {order.customer_id}</p>
    <section className="mt-7 rounded-sm border border-[#eadfe3] bg-white p-5">
      <h2 className="text-lg font-black">Order items</h2>
      {!items?.length ? <p className="mt-4 text-sm text-[#88747c]">No line items recorded.</p> : <div className="mt-4 divide-y divide-[#f0e8eb]">{items.map(item => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold">{item.product_name_snapshot}</p><p className="mt-1 text-xs text-[#88747c]">Quantity {item.quantity} · Commission basis {item.commission_bps_snapshot / 100}%</p></div><p className="font-black">{money(item.unit_price_kobo * item.quantity, order.currency)}</p></div>)}</div>}
      <div className="mt-5 ml-auto max-w-sm border-t border-[#eadfe3] pt-4 text-sm"><div className="flex justify-between py-1"><span className="text-[#88747c]">Subtotal</span><b>{money(order.subtotal_kobo, order.currency)}</b></div><div className="flex justify-between py-1"><span className="text-[#88747c]">Discount</span><b>{money(order.discount_kobo, order.currency)}</b></div><div className="flex justify-between py-2 text-base"><span className="font-bold">Total</span><b>{money(order.total_kobo, order.currency)}</b></div></div>
    </section>
    <section className="mt-5 rounded-sm border border-[#eadfe3] bg-white p-5">
      <h2 className="text-lg font-black">Payment attempts</h2>
      {!payments?.length ? <p className="mt-4 text-sm text-[#88747c]">No payment attempts are linked to this order.</p> : <div className="mt-4 divide-y divide-[#f0e8eb]">{payments.map(p => <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold">{p.provider} · {p.provider_reference}</p><p className="mt-1 text-xs text-[#88747c]">Created {new Date(p.created_at).toLocaleString("en")}{p.verified_at ? " · Verified " + new Date(p.verified_at).toLocaleString("en") : ""}</p></div><div className="text-right"><p className="font-black">{money(p.amount_kobo, p.currency)}</p><p className="mt-1 text-[10px] font-black uppercase text-[#8a2445]">{p.status}</p></div></div>)}</div>}
    </section>
    {order.exchange_rate && <p className="mt-4 text-xs text-[#98858c]">Recorded FX: 1 {order.base_currency} = {order.exchange_rate} {order.currency} · rate date {order.exchange_rate_date || "not recorded"}.</p>}
    <p className="mt-4 text-xs text-[#98858c]">This screen is read-only until payment-provider verification and refund workflows are fully connected.</p>
  </main>;
}
