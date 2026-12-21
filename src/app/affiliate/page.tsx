import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { createMyProductLink } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Affiliate dashboard" };
type LinkRow = { id: string; code: string; product_id: string; promoter_clicks: { count: number }[] };

export default async function AffiliateDashboard({ searchParams }: { searchParams: Promise<{ link?: string; error?: string }> }) {
  const [supabase, params] = await Promise.all([createClient(), searchParams]);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/affiliate");
  const { data: promoter } = await supabase.from("promoters")
    .select("id,full_name,status,created_at").eq("user_id", user.id).maybeSingle();
  if (!promoter) redirect("/account?notice=affiliate-account-not-found");
  if (promoter.status !== "active") return <main className="shell min-h-screen py-16"><h1 className="text-3xl font-black">Affiliate account paused.</h1><p className="muted mt-3">Your affiliate account is currently inactive. Please contact the store owner.</p><form action={signOut} className="mt-6"><button className="secondary-button">Sign out</button></form></main>;

  const [{ data: products }, { data: links }, { data: commissions }, { data: settings }] = await Promise.all([
    supabase.from("products").select("id,name,slug,current_price_kobo").eq("status", "published").order("name"),
    supabase.from("promoter_links").select("id,code,product_id,promoter_clicks(count)").eq("promoter_id", promoter.id).order("created_at", { ascending: false }),
    supabase.from("promoter_commissions").select("id,amount_kobo,status").eq("promoter_id", promoter.id).neq("status", "void"),
    supabase.from("store_settings").select("whatsapp_community_url").eq("id", true).maybeSingle()
  ]);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://exskcom-store-exskcom-store.vercel.app";
  const linkByProduct = new Map((links || []).map((item: LinkRow) => [item.product_id, item]));
  const clickCount = (links || []).reduce((sum: number, item: LinkRow) => sum + (item.promoter_clicks?.[0]?.count || 0), 0);
  const commissionTotal = (commissions || []).reduce((sum, item) => sum + Number(item.amount_kobo || 0), 0);
  return <main className="shell min-h-screen py-8">
    <header className="flex items-center justify-between border-b border-white/10 pb-6">
      <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
      <div className="flex items-center gap-3"><Link href="/products" className="text-xs font-bold text-white/65">Store</Link><form action={signOut}><button className="secondary-button !min-h-9 !px-3 text-xs">Sign out</button></form></div>
    </header>
    <section className="py-10">
      <p className="eyebrow">Affiliate workspace</p>
      <h1 className="mt-3 text-4xl font-black">Welcome, {promoter.full_name}.</h1>
      <p className="muted mt-2 text-sm">Your product links stay saved to this account. Sign in whenever you need to copy them again.</p>
      {params.link && <p role="status" className="mt-5 rounded-sm border border-emerald-500/30 bg-emerald-950/30 p-3 text-sm text-emerald-200">{params.link === "existing" ? "You already have a link for that product. Your original link remains unchanged." : "Your permanent product link has been created."}</p>}
      {params.error && <p role="alert" className="mt-5 rounded-sm border border-rose-500/30 bg-rose-950/30 p-3 text-sm text-rose-200">We could not complete that request. Refresh and try again.</p>}
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        <div className="panel rounded-sm p-5"><p className="text-xs text-white/50">Products linked</p><p className="mt-2 text-3xl font-black">{links?.length || 0}</p></div>
        <div className="panel rounded-sm p-5"><p className="text-xs text-white/50">Tracked clicks</p><p className="mt-2 text-3xl font-black">{clickCount}</p></div>
        <div className="panel rounded-sm p-5"><p className="text-xs text-white/50">Recorded commissions</p><p className="mt-2 text-3xl font-black">₦{(commissionTotal / 100).toLocaleString("en-NG")}</p></div>
      </div>
      {settings?.whatsapp_community_url && <a href={settings.whatsapp_community_url} target="_blank" rel="noopener noreferrer" className="primary-button mt-5 inline-flex">Join WhatsApp Community ↗</a>}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Your catalogue</p><h2 className="mt-2 text-2xl font-black">Product links</h2></div><p className="text-xs text-white/45">One permanent link per product</p></div>
        {!products?.length ? <div className="panel mt-5 rounded-sm p-6"><p className="text-sm">There are no published products to promote right now.</p></div> : <div className="mt-5 grid gap-3">{products.map(product => {
          const existing = linkByProduct.get(product.id) as LinkRow | undefined;
          const url = existing ? origin + "/r/" + existing.code : "";
          return <article key={product.id} className="panel grid gap-4 rounded-sm p-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div><h3 className="font-bold">{product.name}</h3><p className="muted mt-1 text-xs">/{product.slug}</p>{existing && <><p className="mt-3 break-all font-mono text-xs text-rose-200">{url}</p><p className="mt-1 text-[11px] text-white/45">{existing.promoter_clicks?.[0]?.count || 0} tracked clicks · permanent link</p></>}</div>
            {existing ? <button type="button" onClick={undefined} className="min-h-10 rounded-sm border border-white/15 px-4 text-xs font-bold text-white/80" disabled>Link created</button> : <form action={createMyProductLink}><input type="hidden" name="product_id" value={product.id} /><button className="primary-button !min-h-10 !px-4 text-xs">Create my link</button></form>}
            {existing && <form action={createMyProductLink} className="sm:col-span-2"><input type="hidden" name="product_id" value={product.id} /><button className="text-xs font-bold text-rose-300">Open saved link</button></form>}
          </article>;
        })}</div>}
      </section>
      <p className="muted mt-8 text-xs leading-6">Your link and click history are linked to your account. Commission totals show records already created by the store; they do not yet represent an automated checkout attribution or payout statement.</p>
    </section>
  </main>;
}
