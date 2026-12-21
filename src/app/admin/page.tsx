import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";

export const metadata = { title: "Owner overview" };
export const dynamic = "force-dynamic";

const money = (kobo: number) => "₦" + (kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 });
const dateLabel = (value: string) => new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

function Metric({ label, value, note, href }: { label: string; value: string | number; note: string; href?: string }) {
  const body = <><p className="text-xs font-bold text-[#806b73]">{label}</p><p className="mt-3 text-3xl font-black tracking-tight text-[#2a1720]">{value}</p><p className="mt-2 text-xs text-[#98858c]">{note}</p></>;
  return href ? <Link href={href} className="rounded-sm border border-[#eadfe3] bg-white p-5 transition-colors hover:border-[#c99aa9]">{body}</Link> : <div className="rounded-sm border border-[#eadfe3] bg-white p-5">{body}</div>;
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const [{ supabase, user }, params] = await Promise.all([requireStoreOwner(), searchParams]);
  const [
    { count: productCount, error: productError },
    { count: publishedCount, error: publishedError },
    { count: orderCount, error: orderError },
    { count: paidCount, error: paidError },
    { count: customerCount, error: customerError },
    { data: products, error: recentProductsError },
    { data: orders, error: recentOrdersError }
  ] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).neq("id", user.id),
    supabase.from("products").select("id,name,slug,current_price_kobo,status,created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("orders").select("id,order_number,total_kobo,status,created_at").order("created_at", { ascending: false }).limit(5)
  ]);

  const number = (value: number | null, error: unknown) => error ? "—" : (value ?? 0).toLocaleString("en-NG");
  const hasDataError = [productError, publishedError, orderError, paidError, customerError, recentProductsError, recentOrdersError].some(Boolean);

  return (
    <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Business at a glance</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Overview<span className="text-[#a12b50]">.</span></h1><p className="mt-2 text-sm text-[#88747c]">Your store activity, products and customer operations.</p></div>
        <Link href="/admin/products/new" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#761635] px-5 text-sm font-bold text-white hover:bg-[#8b1d40]">＋ Add product</Link>
      </div>

      {params.created === "1" && <p role="status" className="mt-6 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Product saved successfully.</p>}
      {hasDataError && <p role="status" className="mt-6 rounded-sm border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Some dashboard figures could not be loaded. A dash (—) marks unavailable data; refresh or check database access.</p>}

      <section className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total products" value={number(productCount, productError)} note="All catalogue items" href="/admin/products" />
        <Metric label="Published products" value={number(publishedCount, publishedError)} note="Visible in the storefront" href="/admin/products" />
        <Metric label="Total orders" value={number(orderCount, orderError)} note="Every order status" href="/admin/orders" />
        <Metric label="Paid orders" value={number(paidCount, paidError)} note="Orders marked as paid" href="/admin/orders" />
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#a12b50]">Latest activity</p><h2 className="mt-2 text-xl font-black">Recent orders</h2></div><Link href="/admin/orders" className="text-xs font-bold text-[#8c2044]">View all ↗</Link></div>
          {!orders?.length ? <div className="mt-6 rounded-sm bg-[#faf7f8] p-5"><p className="text-sm font-bold text-[#4c343d]">No orders yet</p><p className="mt-1 text-xs leading-5 text-[#927e86]">When customers complete checkout, their orders will appear here.</p></div> : <div className="mt-4 divide-y divide-[#f0e8eb]">{orders.map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="text-sm font-bold text-[#34202a]">{order.order_number}</p><p className="mt-1 text-xs text-[#927e86]">{dateLabel(order.created_at)}</p></div><div className="text-right"><p className="text-sm font-black">{money(order.total_kobo)}</p><span className="text-[10px] font-bold uppercase tracking-wider text-[#8b6c78]">{order.status.replaceAll("_", " ")}</span></div></div>)}</div>}
        </div>
        <div className="rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-6">
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#a12b50]">Store operations</p><h2 className="mt-2 text-xl font-black">Quick access</h2>
          <div className="mt-5 grid gap-2">
            <Link href="/admin/products" className="flex items-center justify-between rounded-sm bg-[#faf7f8] p-4 text-sm font-bold hover:bg-[#f5e9ed]"><span>Manage products</span><span className="text-[#a12b50]">↗</span></Link>
            <Link href="/admin/orders" className="flex items-center justify-between rounded-sm bg-[#faf7f8] p-4 text-sm font-bold hover:bg-[#f5e9ed]"><span>Review orders</span><span className="text-[#a12b50]">↗</span></Link>
            <Link href="/admin/customers" className="flex items-center justify-between rounded-sm bg-[#faf7f8] p-4 text-sm font-bold hover:bg-[#f5e9ed]"><span>View customers</span><span className="text-[#a12b50]">↗</span></Link>
          </div>
          <div className="mt-5 border-t border-[#f0e8eb] pt-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#806b73]">Customer profiles</span><span className="text-lg font-black">{number(customerCount, customerError)}</span></div><p className="mt-1 text-[11px] leading-5 text-[#98858c]">Profiles currently available in the store database.</p></div>
        </div>
      </section>

      <section className="mt-3 rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-[#a12b50]">Catalogue</p><h2 className="mt-2 text-xl font-black">Recently added products</h2></div><Link href="/admin/products" className="text-xs font-bold text-[#8c2044]">Manage catalogue ↗</Link></div>
        {!products?.length ? <p className="mt-5 rounded-sm bg-[#faf7f8] p-5 text-sm text-[#88747c]">Your catalogue is empty. Add your first digital product to get started.</p> : <div className="mt-4 divide-y divide-[#f0e8eb]">{products.map((product) => <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="text-sm font-bold">{product.name}</p><p className="mt-1 text-xs text-[#927e86]">/{product.slug} · {money(product.current_price_kobo)}</p></div><span className="rounded-sm bg-[#f8edf1] px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-[#8a2445]">{product.status}</span></div>)}</div>}
      </section>
      <p className="mt-6 text-[11px] text-[#a18d94]">Figures are loaded from your live store database. Payment revenue and promoter analytics will be added when their verified workflows are connected.</p>
    </main>
  );
}
