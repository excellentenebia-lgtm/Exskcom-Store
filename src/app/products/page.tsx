import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatStorePrice, getVisitorCurrency } from "@/lib/currency";
import { ProductCatalog, type CatalogProduct } from "./product-catalog";

export const metadata = { title: "Digital products", description: "Explore digital products from Exskcom Store." };
export const dynamic = "force-dynamic";

type Product = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  current_price_kobo: number;
  old_price_kobo: number | null;
  published_at: string | null;
  category: { name: string; slug: string } | { name: string; slug: string }[] | null;
};

export default async function ProductsPage() {
  const visitor = await getVisitorCurrency();
  let products: Product[] = [];
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (configured) {
    const supabase = await createClient();
    const { data } = await supabase.from("products")
      .select("id,name,slug,short_description,current_price_kobo,old_price_kobo,published_at,category:categories(name,slug)")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(100);
    products = (data || []) as Product[];
  }

  const catalogProducts: CatalogProduct[] = await Promise.all(products.map(async (product) => {
    const category = Array.isArray(product.category) ? product.category[0] || null : product.category;
    const price = await formatStorePrice(product.current_price_kobo, visitor.currency);
    const oldPrice = product.old_price_kobo ? await formatStorePrice(product.old_price_kobo, visitor.currency) : null;
    return {
      id: product.id, name: product.name, slug: product.slug, shortDescription: product.short_description,
      categoryName: category?.name || null, categorySlug: category?.slug || null,
      priceLabel: price.formatted, oldPriceLabel: oldPrice?.formatted || null,
      priceKobo: product.current_price_kobo, oldPriceKobo: product.old_price_kobo,
      publishedAt: product.published_at, isConverted: price.isConverted, rateDate: price.rateDate, currency: visitor.currency
    };
  }));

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
        {!configured ? <div className="panel mt-10 rounded-sm p-7"><h2 className="text-lg font-bold">The store is being connected.</h2><p className="muted mt-2 text-sm leading-6">The product catalogue will appear after the Supabase project and database migration are configured.</p></div> :
          products.length === 0 ? <div className="panel mt-10 rounded-sm p-7"><h2 className="text-lg font-bold">New products are on the way.</h2><p className="muted mt-2 text-sm">There are no published products yet. Please check back soon.</p></div> :
          <ProductCatalog products={catalogProducts} />}
      </section>
    </main>
  );
}
