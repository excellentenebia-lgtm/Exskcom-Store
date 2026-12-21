import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";
import { signOut } from "@/app/auth/actions";

export const metadata = { title: "Store administration" };
export const dynamic = "force-dynamic";

type Product = {
  id: string;
  name: string;
  slug: string;
  current_price_kobo: number;
  status: string;
  created_at: string;
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const [{ supabase, user }, params] = await Promise.all([requireStoreOwner(), searchParams]);
  const [{ data: products }, { count: productCount }, { count: publishedCount }] = await Promise.all([
    supabase.from("products").select("id,name,slug,current_price_kobo,status,created_at").order("created_at", { ascending: false }).limit(12),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "published")
  ]);

  return (
    <main className="shell min-h-screen py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE / ADMIN</Link>
        <div className="flex items-center gap-3"><span className="hidden text-xs text-white/45 sm:inline">{user.email}</span><form action={signOut}><button className="secondary-button !min-h-10 !px-4 text-xs">Sign out</button></form></div>
      </header>
      <section className="py-10">
        <p className="eyebrow">Owner workspace</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight">Store overview.</h1>
        <p className="muted mt-3">Manage your digital catalogue and monitor the store foundation.</p>
        {params.created === "1" && <p role="status" className="mt-5 border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">Product saved successfully.</p>}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="panel rounded-sm p-5"><p className="eyebrow">All products</p><p className="mt-3 text-3xl font-black">{productCount ?? 0}</p></div>
          <div className="panel rounded-sm p-5"><p className="eyebrow">Published</p><p className="mt-3 text-3xl font-black">{publishedCount ?? 0}</p></div>
          <div className="panel rounded-sm p-5"><p className="eyebrow">Account</p><p className="mt-3 text-sm font-bold">Super Admin</p><p className="muted mt-1 text-xs">Owner access verified server-side</p></div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-black">Product catalogue</h2><p className="muted mt-1 text-sm">Create products and prepare them for publishing.</p></div><Link href="/admin/products/new" className="primary-button">Add product <span aria-hidden="true">↗</span></Link></div>
        <div className="panel mt-5 overflow-hidden rounded-sm">
          {!products?.length ? <p className="muted p-6 text-sm">No products yet. Add your first digital product to begin building the catalogue.</p> : <div className="divide-y divide-white/10">{(products as Product[]).map((product) => <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 p-5"><div><p className="font-bold">{product.name}</p><p className="muted mt-1 text-xs">/{product.slug} · ₦{(product.current_price_kobo / 100).toLocaleString("en-NG")}</p></div><span className="rounded-sm border border-white/15 px-3 py-1 text-xs uppercase tracking-wider text-white/65">{product.status}</span></div>)}</div>}
        </div>
      </section>
    </main>
  );
}
