import { requireStoreOwner } from "@/lib/auth/require-owner";

export const dynamic = "force-dynamic";
export const metadata = { title: "Financial reports" };

const formatMoney = (amount: number, currency: string) => {
  try { return new Intl.NumberFormat("en", { style: "currency", currency: currency.trim(), maximumFractionDigits: 2 }).format(amount / 100); }
  catch { return currency.trim() + " " + (amount / 100).toLocaleString("en"); }
};

export default async function ReportsPage() {
  const { supabase } = await requireStoreOwner();
  const [{ data: payments, error: paymentError }, { data: commissions, error: commissionError }, { data: orders, error: orderError }] = await Promise.all([
    supabase.from("payments").select("id,provider,provider_reference,amount_kobo,currency,status,verified_at,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("promoter_commissions").select("id,amount_kobo,currency,status,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("orders").select("id,total_kobo,currency,status,created_at").order("created_at", { ascending: false }).limit(200)
  ]);
  const successful = (payments || []).filter(p => p.status === "successful" && p.verified_at);
  const totals = new Map<string, number>();
  successful.forEach(p => totals.set(p.currency.trim(), (totals.get(p.currency.trim()) || 0) + Number(p.amount_kobo)));
  const outstanding = (commissions || []).filter(c => ["pending", "approved"].includes(c.status));
  const paidCommissions = (commissions || []).filter(c => c.status === "paid");
  const hasError = paymentError || commissionError || orderError;
  return <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Finance and reconciliation</p>
    <h1 className="mt-2 text-3xl font-black">Reports<span className="text-[#a12b50]">.</span></h1>
    <p className="mt-2 text-sm text-[#88747c]">Verified payment records, order activity and promoter liabilities.</p>
    {hasError && <p className="mt-5 border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Some report data could not be loaded. Please refresh and review database permissions.</p>}
    <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Verified payments</p><p className="mt-2 text-3xl font-black">{successful.length}</p></div>
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Orders recorded</p><p className="mt-2 text-3xl font-black">{orders?.length ?? "—"}</p></div>
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Unpaid commissions</p><p className="mt-2 text-3xl font-black">{outstanding.length}</p></div>
      <div className="rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Paid commissions</p><p className="mt-2 text-3xl font-black">{paidCommissions.length}</p></div>
    </section>
    <section className="mt-5 rounded-sm border border-[#eadfe3] bg-white p-5">
      <h2 className="text-lg font-black">Verified payment totals</h2>
      {!totals.size ? <p className="mt-3 text-sm text-[#88747c]">No verified payments have been recorded yet.</p> : <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from(totals.entries()).map(([currency, amount]) => <div key={currency} className="rounded-sm bg-[#faf7f8] p-4"><p className="text-xs font-bold text-[#806b73]">{currency}</p><p className="mt-2 text-2xl font-black">{formatMoney(amount, currency)}</p></div>)}</div>}
      <p className="mt-3 text-[11px] text-[#98858c]">Only successful payments with a verification timestamp are counted. Figures are grouped by their recorded transaction currency.</p>
    </section>
    <section className="mt-5 overflow-hidden rounded-sm border border-[#eadfe3] bg-white">
      <div className="border-b border-[#f0e8eb] p-5"><h2 className="text-lg font-black">Payment reconciliation log</h2><p className="mt-1 text-xs text-[#88747c]">Latest payment attempts and provider references.</p></div>
      {!payments?.length ? <p className="p-6 text-sm text-[#88747c]">No payment attempts recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#faf6f7] text-[10px] uppercase tracking-wider text-[#8c747d]"><tr><th className="px-5 py-4">Provider / reference</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Verified</th><th className="px-5 py-4">Created</th></tr></thead><tbody className="divide-y divide-[#f0e8eb]">{payments.map(p => <tr key={p.id}><td className="px-5 py-4"><p className="font-bold">{p.provider}</p><p className="mt-1 font-mono text-xs text-[#88747c]">{p.provider_reference}</p></td><td className="px-5 py-4 font-bold">{formatMoney(Number(p.amount_kobo), p.currency)}</td><td className="px-5 py-4"><span className="rounded-sm bg-[#f8edf1] px-2 py-1 text-[10px] font-black uppercase text-[#8a2445]">{p.status}</span></td><td className="px-5 py-4 text-xs text-[#88747c]">{p.verified_at ? new Date(p.verified_at).toLocaleString("en") : "Not verified"}</td><td className="px-5 py-4 text-xs text-[#88747c]">{new Date(p.created_at).toLocaleDateString("en")}</td></tr>)}</tbody></table></div>}
    </section>
    <p className="mt-4 text-xs text-[#98858c]">This is a read-only reconciliation report. Automated provider re-query, refunds and settlement matching must be connected to a verified payment provider before funds or statuses can be changed.</p>
  </main>;
}
