import { requireStoreOwner } from "@/lib/auth/require-owner";

export const metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const { supabase, user } = await requireStoreOwner();
  const [{ data: customers, error }, { count: total }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,created_at").neq("id", user.id).order("created_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("id", { count: "exact", head: true }).neq("id", user.id)
  ]);
  return <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Customer relationships</p><h1 className="mt-2 text-3xl font-black">Customers<span className="text-[#a12b50]">.</span></h1><p className="mt-2 text-sm text-[#88747c]">Customer profile records and account activity.</p>
    <div className="mt-7 rounded-sm border border-[#eadfe3] bg-white p-5"><p className="text-xs font-bold text-[#806b73]">Registered customer profiles</p><p className="mt-2 text-3xl font-black">{total ?? "—"}</p></div>
    <div className="mt-5 overflow-hidden rounded-sm border border-[#eadfe3] bg-white">
      {error ? <p className="p-6 text-sm text-red-700">Customer profiles could not be loaded. Please refresh and try again.</p> : !customers?.length ? <div className="p-8"><p className="font-bold">No customer profiles yet.</p><p className="mt-2 text-sm text-[#88747c]">New customer accounts will appear here once they register.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-[#faf6f7] text-[10px] uppercase tracking-wider text-[#8c747d]"><tr><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Account reference</th><th className="px-5 py-4">Joined</th></tr></thead><tbody className="divide-y divide-[#f0e8eb]">{customers.map((customer)=><tr key={customer.id}><td className="px-5 py-4 font-bold">{customer.full_name || "Customer"}</td><td className="px-5 py-4 font-mono text-xs text-[#88747c]">{customer.id.slice(0,8)}…</td><td className="px-5 py-4 text-xs text-[#88747c]">{new Date(customer.created_at).toLocaleDateString("en-NG")}</td></tr>)}</tbody></table></div>}
    </div>
    <p className="mt-4 text-xs text-[#98858c]">Customer email addresses are intentionally not exposed in this dashboard view. Purchase history will be linked here when order-detail workflows are implemented.</p>
  </main>;
}
