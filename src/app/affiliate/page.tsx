import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { createMyProductLink } from "./actions";
import { startAffiliateMembershipPayment } from "./membership/actions";
import { CopyAffiliateLink } from "./copy-link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Affiliate dashboard" };
type LinkRow = { id: string; code: string; product_id: string; promoter_clicks: { count: number }[] };

const money = (amount: number) => "₦" + (amount / 100).toLocaleString("en-NG");

export default async function AffiliateDashboard({ searchParams }: { searchParams: Promise<{ link?: string; error?: string; payment?: string }> }) {
  const [supabase, params] = await Promise.all([createClient(), searchParams]);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/affiliate");
  if (user.email) {
    await supabase.from("promoters").update({ user_id: user.id }).is("user_id", null).ilike("contact_email", user.email);
  }
  const { data: promoter } = await supabase.from("promoters")
    .select("id,full_name,status,created_at").eq("user_id", user.id).maybeSingle();
  if (!promoter) redirect("/account?notice=affiliate-account-not-found");
  if (promoter.status !== "active") return <main className="shell min-h-screen py-16"><h1 className="text-3xl font-black">Affiliate account paused.</h1><p className="muted mt-3">Your affiliate account is currently inactive. Please contact the store owner.</p><form action={signOut} className="mt-6"><button className="secondary-button">Sign out</button></form></main>;

  const [{ data: membershipRows }, { data: settings }] = await Promise.all([
    supabase.rpc("get_my_affiliate_membership"),
    supabase.from("store_settings").select("whatsapp_community_url").eq("id", true).maybeSingle()
  ]);
  const membership = membershipRows?.[0] || null;
  const active = membership?.is_active === true;
  const yearsPaid = Number(membership?.years_paid || 0);
  const annualPrice = yearsPaid === 0 ? 250000 : 500000;

  const [{ data: products }, { data: links }, { data: commissions }] = await Promise.all([
    supabase.from("products").select("id,name,slug,current_price_kobo").eq("status", "published").order("name"),
    supabase.from("promoter_links").select("id,code,product_id,promoter_clicks(count)").eq("promoter_id", promoter.id).order("created_at", { ascending: false }),
    supabase.from("promoter_commissions").select("id,amount_kobo,status").eq("promoter_id", promoter.id).neq("status", "void")
  ]);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://exskcom-store-exskcom-store.vercel.app";
  const linkByProduct = new Map<string, LinkRow>((links || []).map((item: LinkRow) => [item.product_id, item] as const));
  const clickCount = (links || []).reduce((sum: number, item: LinkRow) => sum + (item.promoter_clicks?.[0]?.count || 0), 0);
  const commissionTotal = (commissions || []).reduce((sum, item) => sum + Number(item.amount_kobo || 0), 0);
  const paymentMessages: Record<string, string> = {
    success: "Your Paystack payment has been verified and your membership is active.",
    "not-confirmed": "Paystack has not confirmed this payment. Your membership has not been activated.",
    "verification-error": "We could not verify the payment just now. Please refresh or contact support.",
    "initialize-failed": "We could not start your Paystack checkout. Please try again.",
    "configuration-error": "Payment configuration is incomplete. Please contact the store owner.",
    "setup-error": "We could not create your payment record. Please try again.",
    "membership-required": "Choose a membership plan and complete payment before creating or using promotional links.",
    "account-inactive": "Your affiliate account is not currently active."
  };
  return <main className="shell min-h-screen py-8">
    <header className="flex items-center justify-between border-b border-white/10 pb-6">
      <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
      <div className="flex items-center gap-3"><Link href="/products" className="text-xs font-bold text-white/65">Store</Link><form action={signOut}><button className="secondary-button !min-h-9 !px-3 text-xs">Sign out</button></form></div>
    </header>
    <section className="py-10">
      <p className="eyebrow">Affiliate workspace</p>
      <h1 className="mt-3 text-4xl font-black">Welcome, {promoter.full_name}.</h1>
      <p className="muted mt-2 text-sm">Your product links stay saved to this account. Sign in whenever you need to copy the same links again.</p>
      {params.payment && <p role="status" className="mt-5 rounded-sm border border-rose-500/30 bg-rose-950/30 p-3 text-sm text-rose-100">{paymentMessages[params.payment] || "Payment status updated."}</p>}
      {params.link && <p role="status" className="mt-5 rounded-sm border border-emerald-500/30 bg-emerald-950/30 p-3 text-sm text-emerald-200">{params.link === "existing" ? "You already have a link for that product. Your original link remains unchanged." : "Your permanent product link has been created."}</p>}
      {params.error && <p role="alert" className="mt-5 rounded-sm border border-rose-500/30 bg-rose-950/30 p-3 text-sm text-rose-200">We could not complete that request. Refresh and try again.</p>}

      <section className="panel mt-7 rounded-sm p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="eyebrow">Affiliate membership</p><h2 className="mt-2 text-2xl font-black">{active ? "Membership active" : "Activate your membership"}</h2>
            <p className="muted mt-2 text-sm">{active && membership?.expires_at ? "Current access expires " + new Date(membership.expires_at).toLocaleDateString("en-NG", { dateStyle: "long" }) + ". Renew any time to extend it." : "Your account is ready, but promotional tools remain locked until membership payment is verified."}</p>
          </div>
          <span className="rounded-sm border border-rose-400/30 px-3 py-2 text-xs font-black uppercase text-rose-200">{active ? "Active" : "Payment required"}</span>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <form action={startAffiliateMembershipPayment} className="rounded-sm border border-white/10 bg-black/15 p-5">
            <input type="hidden" name="plan" value="annual" />
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">{yearsPaid === 0 ? "First year" : "Annual renewal"}</p>
            <p className="mt-2 text-3xl font-black">{money(annualPrice)}</p>
            <p className="muted mt-2 text-xs">12 months of affiliate access. Manual renewal.</p>
            <button className="primary-button mt-5 w-full">Pay with Paystack</button>
          </form>
          <form action={startAffiliateMembershipPayment} className="rounded-sm border border-rose-400/35 bg-rose-950/15 p-5">
            <input type="hidden" name="plan" value="ten_year" />
            <p className="text-xs font-bold uppercase tracking-wider text-rose-200">10-year prepaid plan</p>
            <p className="mt-2 text-3xl font-black">₦30,000</p>
            <p className="mt-2 text-xs text-rose-100/70">Save ₦17,500 · 36.84% discount · 10 years of access.</p>
            <button className="secondary-button mt-5 w-full !border-rose-300/40 !text-rose-100">Choose 10-year plan</button>
          </form>
        </div>
        <p className="muted mt-4 text-[11px]">Payments are processed in NGN. Membership dates and access checks are determined by the database clock, not your device clock.</p>
      </section>

      {active && <>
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
              <div><h3 className="font-bold">{product.name}</h3><p className="muted mt-1 text-xs">/{product.slug}</p>{existing && <><div className="mt-3"><CopyAffiliateLink url={url} /></div><p className="mt-1 text-[11px] text-white/45">{existing.promoter_clicks?.[0]?.count || 0} tracked clicks · permanent link</p></>}</div>
              {!existing && <form action={createMyProductLink}><input type="hidden" name="product_id" value={product.id} /><button className="primary-button !min-h-10 !px-4 text-xs">Create my link</button></form>}
            </article>;
          })}</div>}
        </section>
        <p className="muted mt-8 text-xs leading-6">Commission totals show existing records. Automatic checkout attribution and payout reporting are being connected separately.</p>
      </>}
    </section>
  </main>;
}
