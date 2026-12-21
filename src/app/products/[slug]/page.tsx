import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatStorePrice, getVisitorCurrency } from "@/lib/currency";
import { ProductEngagement } from "./product-engagement";

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  current_price_kobo: number;
  old_price_kobo: number | null;
  cover_image_path: string | null;
};

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const visitor = await getVisitorCurrency();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return <main className="shell min-h-screen py-12"><Link href="/products" className="text-sm text-rose-300">← All products</Link><div className="panel mt-8 rounded-sm p-7"><h1 className="text-2xl font-black">Product pages are being connected.</h1><p className="muted mt-2 text-sm">The catalogue database will be enabled during setup.</p></div></main>;
  }
  const supabase = await createClient();
  const { data } = await supabase.from("products")
    .select("id,name,slug,description,short_description,current_price_kobo,old_price_kobo,cover_image_path")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) notFound();

  const product = data as Product;
  const price = await formatStorePrice(product.current_price_kobo, visitor.currency);
  const oldPrice = product.old_price_kobo ? await formatStorePrice(product.old_price_kobo, visitor.currency) : null;

  return (
    <main className="shell min-h-screen py-8">
      <header className="border-b border-white/10 pb-6"><Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link></header>
      <div className="py-8"><Link href="/products" className="text-sm text-white/55 hover:text-white">← All products</Link></div>
      <article className="grid gap-10 pb-20 lg:grid-cols-[.85fr_1.15fr]">
        <div className="panel grid min-h-64 place-items-center rounded-sm p-8 text-center"><span className="text-sm font-black tracking-[.2em] text-rose-300">EXSKCOM DIGITAL PRODUCT</span></div>
        <div>
          <p className="eyebrow">Digital download</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">{product.name}</h1>
          <p className="muted mt-4 leading-7">{product.short_description}</p>
          <div className="mt-7 flex items-baseline gap-3"><span className="text-3xl font-black">{price.formatted}</span>{oldPrice && product.old_price_kobo && product.old_price_kobo > product.current_price_kobo && <span className="text-sm text-white/45 line-through">{oldPrice.formatted}</span>}</div>
          {price.isConverted ? <p className="mt-2 text-[11px] text-white/45">Approximate local price · reference rate {price.rateDate}. Final checkout amount is confirmed before payment.</p> : visitor.currency !== "NGN" ? <p className="mt-2 text-[11px] text-white/45">Local conversion is temporarily unavailable; showing the base NGN price.</p> : null}
          <ProductEngagement productId={product.id} slug={product.slug} />
          <div className="panel mt-8 rounded-sm p-6"><h2 className="font-bold">Product information</h2><p className="muted mt-3 whitespace-pre-wrap text-sm leading-7">{product.description || product.short_description || "More information will be available soon."}</p></div>
          <div className="mt-8 rounded-sm border border-rose-500/25 bg-rose-500/[.06] p-6">
            <h2 className="font-bold">Earn commissions per sale</h2><p className="muted mt-2 text-sm">Interested in becoming a promoter?</p>
            <a href="https://wa.me/2347025278855?text=Hello%2C%20I%27m%20interested%20in%20becoming%20a%20promoter%20for%20Exskcom%20Store." target="_blank" rel="noopener noreferrer" className="primary-button mt-4 w-full">Become a Promoter</a>
          </div>
          <p className="muted mt-5 text-xs">Secure checkout will be enabled after payment configuration and verification testing.</p>
        </div>
      </article>
    </main>
  );
}
