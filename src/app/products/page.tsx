import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatStorePrice, getVisitorCurrency } from "@/lib/currency";

export const metadata = { title: "Digital products", description: "Explore digital products from Exskcom Store." };
export const dynamic = "force-dynamic";

type Product = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  current_price_kobo: number;
  old_price_kobo: number | null;
};

export default async function ProductsPage() {
  const visitor = await getVisitorCurrency();
  let products: Product[] = [];
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (configured) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("products")
      .select("id,name,slug,short_description,current_price_kobo,old_price_kobo")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(24);
    products = (data || []) as Product[];
  }

  return (
    <main className="shell min-h-screen py-8">
      <header className="flex items-center justify-between border-b border-white/10 pb-6">
        <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
        <Link href="/login" className="secondary-button !min-h-10 !px-4 text-xs">Sign in</Link>
      </header>
      <section className="py-14">
        <p className="eyebrow">The catalogue</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Explore digital products.</h1>
        <p className="muted mt-4 max-w-xl leading-7">Useful resources, templates and knowledge to help you move forward.</p>
        {!configured ? (
          <div className="panel mt-10 rounded-sm p-7"><h2 className="text-lg font-bold">The store is being connected.</h2><p className="muted mt-2 text-sm leading-6">The product catalogue will appear after the Supabase project and database migration are configured.</p></div>
        ) : products.length === 0 ? (
          <div className="panel mt-10 rounded-sm p-7"><h2 className="text-lg font-bold">New products are on the way.</h2><p className="muted mt-2 text-sm">There are no published products yet. Please check back soon.</p></div>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {await Promise.all(products.map(async (product) => {
              const price = await formatStorePrice(product.current_price_kobo, visitor.currency);
              const oldPrice = product.old_price_kobo ? await formatStorePrice(product.old_price_kobo, visitor.currency) : null;
              return (
              <article key={product.id} className="panel rounded-sm p-5">
                <p className="eyebrow">Digital download</p>
                <h2 className="mt-5 text-xl font-bold">{product.name}</h2>
                <p className="muted mt-2 min-h-12 text-sm leading-6">{product.short_description}</p>
                <p className="mt-5 text-xl font-black">{price.formatted}</p>
                {oldPrice && product.old_price_kobo && product.old_price_kobo > product.current_price_kobo && <p className="mt-1 text-xs text-white/45 line-through">{oldPrice.formatted}</p>}
                {price.isConverted && <p className="mt-1 text-[10px] text-white/45">Approximate local price · reference rate {price.rateDate}</p>}
                {!price.isConverted && visitor.currency !== "NGN" && <p className="mt-1 text-[10px] text-white/45">Base price shown in NGN; local conversion is temporarily unavailable.</p>}
                <Link href={`/products/${product.slug}`} className="secondary-button mt-5 w-full">View product</Link>
                <div className="mt-5 rounded-sm border border-rose-500/25 bg-rose-500/[.06] p-4">
                  <p className="text-sm font-bold">Earn commissions per sale</p>
                  <p className="muted mt-1 text-xs">Interested in becoming a promoter?</p>
                  <a href="https://wa.me/2347025278855?text=Hello%2C%20I%27m%20interested%20in%20becoming%20a%20promoter%20for%20Exskcom%20Store." target="_blank" rel="noopener noreferrer" className="primary-button mt-3 w-full">Become a Promoter</a>
                </div>
              </article>
              );
            }))}
          </div>
        )}
      </section>
    </main>
  );
}