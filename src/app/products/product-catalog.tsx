"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  priceLabel: string;
  oldPriceLabel: string | null;
  priceKobo: number;
  oldPriceKobo: number | null;
  publishedAt: string | null;
  isConverted: boolean;
  rateDate?: string;
  currency: string;
};

export function ProductCatalog({ products }: { products: CatalogProduct[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [category, setCategory] = useState("all");
  const categories = useMemo(() => Array.from(new Map(products.filter((p) => p.categorySlug && p.categoryName).map((p) => [p.categorySlug as string, p.categoryName as string])).entries()).sort((a, b) => a[1].localeCompare(b[1])), [products]);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const filtered = products.filter((product) =>
      (!term || product.name.toLocaleLowerCase().includes(term) || (product.shortDescription || "").toLocaleLowerCase().includes(term)) &&
      (category === "all" || product.categorySlug === category)
    );
    return filtered.sort((a, b) => {
      if (sort === "price-low") return a.priceKobo - b.priceKobo;
      if (sort === "price-high") return b.priceKobo - a.priceKobo;
      if (sort === "name") return a.name.localeCompare(b.name);
      return new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime();
    });
  }, [products, query, sort, category]);

  return (
    <div className="mt-10">
      <div className="grid gap-3 rounded-sm border border-white/10 bg-white/[.03] p-3 sm:grid-cols-2 lg:grid-cols-[1fr_190px_210px]">
        <label className="grid gap-1.5">
          <span className="px-1 text-[10px] font-black uppercase tracking-[.16em] text-white/45">Search products</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or description…" className="min-h-11 w-full rounded-sm border border-white/10 bg-black/20 px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-rose-400" />
        </label>
        <label className="grid gap-1.5">
          <span className="px-1 text-[10px] font-black uppercase tracking-[.16em] text-white/45">Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="min-h-11 w-full rounded-sm border border-white/10 bg-[#21131a] px-4 text-sm text-white outline-none focus:border-rose-400">
            <option value="all">All categories</option>
            {categories.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="px-1 text-[10px] font-black uppercase tracking-[.16em] text-white/45">Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="min-h-11 w-full rounded-sm border border-white/10 bg-[#21131a] px-4 text-sm text-white outline-none focus:border-rose-400">
            <option value="newest">Newest first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-white/45">{visibleProducts.length} of {products.length} products</p>
        {(query || category !== "all") && <button type="button" onClick={() => { setQuery(""); setCategory("all"); }} className="text-xs font-bold text-rose-300 hover:text-white">Clear filters</button>}
      </div>
      {visibleProducts.length === 0 ? (
        <div className="panel mt-5 rounded-sm p-8"><h2 className="text-lg font-bold">No matching products.</h2><p className="muted mt-2 text-sm">Try another search or category, or clear your filters.</p></div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <article key={product.id} className="panel rounded-sm p-5">
              <div className="flex items-center justify-between gap-2"><p className="eyebrow">Digital download</p>{product.categoryName && <span className="rounded-sm bg-white/10 px-2 py-1 text-[10px] font-bold text-white/65">{product.categoryName}</span>}</div>
              <h2 className="mt-5 text-xl font-bold">{product.name}</h2>
              <p className="muted mt-2 min-h-12 text-sm leading-6">{product.shortDescription}</p>
              <p className="mt-5 text-xl font-black">{product.priceLabel}</p>
              {product.oldPriceLabel && product.oldPriceKobo !== null && product.oldPriceKobo > product.priceKobo && <p className="mt-1 text-xs text-white/45 line-through">{product.oldPriceLabel}</p>}
              {product.isConverted && <p className="mt-1 text-[10px] text-white/45">Approximate local price · reference rate {product.rateDate}</p>}
              {!product.isConverted && product.currency !== "NGN" && <p className="mt-1 text-[10px] text-white/45">Base price shown in NGN; local conversion is temporarily unavailable.</p>}
              <Link href={`/products/${product.slug}`} className="secondary-button mt-5 w-full">View product</Link>
              <div className="mt-5 rounded-sm border border-rose-500/25 bg-rose-500/[.06] p-4">
                <p className="text-sm font-bold">Earn commissions per sale</p><p className="muted mt-1 text-xs">Interested in becoming a promoter?</p>
                <a href="https://wa.me/2347025278855?text=Hello%2C%20I%27m%20interested%20in%20becoming%20a%20promoter%20for%20Exskcom%20Store." target="_blank" rel="noopener noreferrer" className="primary-button mt-3 w-full">Become a Promoter</a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
