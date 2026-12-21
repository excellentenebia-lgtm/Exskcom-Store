import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { formatStorePrice, getVisitorCurrency } from "@/lib/currency";

export const metadata = { title: "My account" };
export const dynamic = "force-dynamic";

type SavedProduct = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  current_price_kobo: number;
};

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: isOwner }, { data: affiliate }, visitor] = await Promise.all([
    supabase.rpc("is_store_owner"),
    supabase.from("promoters").select("id,status").eq("user_id", user.id).maybeSingle(),
    getVisitorCurrency()
  ]);

  const [{ data: wishlistRows }, { data: recentRows }] = await Promise.all([
    supabase.from("customer_wishlist")
      .select("created_at, product:products(id,name,slug,short_description,current_price_kobo)")
      .order("created_at", { ascending: false }).limit(24),
    supabase.from("recently_viewed_products")
      .select("viewed_at, product:products(id,name,slug,short_description,current_price_kobo)")
      .order("viewed_at", { ascending: false }).limit(12)
  ]);

  type ProductRelation = SavedProduct | SavedProduct[] | null;
  const wishlist = (wishlistRows || []).flatMap((row: { product: ProductRelation }) => row.product ? (Array.isArray(row.product) ? row.product : [row.product]) : []);
  const recent = (recentRows || []).flatMap((row: { product: ProductRelation }) => row.product ? (Array.isArray(row.product) ? row.product : [row.product]) : []);
  async function price(product: SavedProduct) {
    const formatted = await formatStorePrice(product.current_price_kobo, visitor.currency);
    return formatted.formatted;
  }
  const wishlistPrices = await Promise.all(wishlist.map(price));
  const recentPrices = await Promise.all(recent.map(price));

  function ProductRows({ products, prices, empty }: { products: SavedProduct[]; prices: string[]; empty: string }) {
    if (!products.length) return <p className="muted mt-5 text-sm">{empty}</p>;
    return <div className="mt-4 divide-y divide-white/10">{products.map((product, index) => (
      <Link key={product.id} href={`/products/${product.slug}`} className="flex items-center justify-between gap-4 py-4 hover:text-rose-200">
        <span className="min-w-0"><span className="block truncate text-sm font-bold">{product.name}</span><span className="muted mt-1 block truncate text-xs">{product.short_description || "Digital product"}</span></span>
        <span className="shrink-0 text-sm font-black">{prices[index]}</span>
      </Link>
    ))}</div>;
  }

  return (
    <main className="shell min-h-screen py-12">
      <header className="flex items-center justify-between border-b border-white/10 pb-6">
        <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
        <form action={signOut}><button className="secondary-button !min-h-10 !px-4 text-xs">Sign out</button></form>
      </header>
      <section className="py-12">
        <p className="eyebrow">Customer account</p>
        <h1 className="mt-3 text-4xl font-black">Welcome{user.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ""}.</h1>
        <p className="muted mt-3">Your saved products and browsing history are available here.</p>
        {isOwner === true && <Link href="/admin" className="primary-button mt-6">Open store administration ↗</Link>}{affiliate && <Link href="/affiliate" className="secondary-button mt-6 ml-2">Open affiliate dashboard ↗</Link>}
        <div className="panel mt-8 max-w-2xl rounded-sm p-6">
          <p className="text-xs font-bold tracking-widest text-white/45">SIGNED IN AS</p>
          <p className="mt-2 break-all font-semibold">{user.email}</p>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <section className="panel rounded-sm p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">My wishlist</h2><span className="text-xs text-white/45">{wishlist.length} saved</span></div><ProductRows products={wishlist} prices={wishlistPrices} empty="You haven't saved any products yet. Open a product and tap Add to wishlist." /></section>
          <section className="panel rounded-sm p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Recently viewed</h2><span className="text-xs text-white/45">{recent.length} products</span></div><ProductRows products={recent} prices={recentPrices} empty="Products you view while signed in will appear here." /></section>
        </div>
      </section>
    </main>
  );
}
