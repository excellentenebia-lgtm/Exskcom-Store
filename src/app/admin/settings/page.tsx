import { requireStoreOwner } from "@/lib/auth/require-owner";
import { saveCommunityLink } from "./actions";

export const dynamic = "force-dynamic";
const field = "min-h-12 w-full rounded-sm border border-[#e7dce0] bg-white px-3 text-sm outline-none focus:border-[#a12b50]";

export default async function StoreSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [{ supabase }, params] = await Promise.all([requireStoreOwner(), searchParams]);
  const { data } = await supabase.from("store_settings").select("whatsapp_community_url").eq("id", true).maybeSingle();
  return <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
    <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Store configuration</p>
    <h1 className="mt-2 text-3xl font-black">Settings<span className="text-[#a12b50]">.</span></h1>
    <p className="mt-2 text-sm text-[#88747c]">Manage the public WhatsApp Community invitation.</p>
    {params.saved && <p role="status" className="mt-5 border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Community link saved. The Join Community button is now visible.</p>}
    {params.error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{params.error === "url" ? "Enter a valid WhatsApp Community invitation link (https://chat.whatsapp.com/...)." : "The setting could not be saved. Please try again."}</p>}
    <form action={saveCommunityLink} className="mt-7 grid gap-4 rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-7">
      <div><h2 className="text-lg font-black">WhatsApp Community</h2><p className="mt-1 text-sm leading-6 text-[#88747c]">Add your WhatsApp Community invite link. The Join Community button stays hidden across the store until a valid link is saved here.</p></div>
      <label className="grid gap-2 text-sm font-bold">Community invitation URL<input name="whatsapp_community_url" type="url" defaultValue={data?.whatsapp_community_url || ""} placeholder="https://chat.whatsapp.com/..." className={field} /></label>
      <p className="text-xs text-[#98858c]">Leave this field empty and save to hide the button again.</p>
      <button className="min-h-11 rounded-sm bg-[#761635] px-4 text-sm font-bold text-white">Save community link</button>
    </form>
  </main>;
}
