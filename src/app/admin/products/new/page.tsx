import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";
import { createProduct } from "@/app/admin/actions";

export const metadata = { title: "Add a product" };
export const dynamic = "force-dynamic";

const field = "w-full rounded-sm border border-[#e7dce0] bg-white px-4 py-3 text-sm text-[#2b1720] outline-none placeholder:text-[#b29fa6] focus:border-[#a12b50]";

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ supabase }, params] = await Promise.all([requireStoreOwner(), searchParams]);
  const { data: categories } = await supabase.from("categories").select("id,name").eq("is_active", true).order("sort_order").order("name");
  const errorMessage = params.error === "slug-exists" ? "That product URL is already in use. Choose a different URL." : params.error === "category" ? "Choose an active category or leave this field blank." : params.error ? "Please check the form fields and try again." : "";

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
      <Link href="/admin/products" className="text-sm font-semibold text-[#8a2445]">← Back to products</Link>
      <p className="mt-8 text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Catalogue management</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">Add a product<span className="text-[#a12b50]">.</span></h1>
      <p className="mt-2 text-sm leading-6 text-[#88747c]">Enter the product details and pricing. A draft stays hidden from customers until you publish it.</p>
      {errorMessage && <p role="alert" className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800">{errorMessage}</p>}
      <form action={createProduct} className="mt-7 grid gap-5 rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-7">
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Product name<input required name="name" maxLength={160} className={field} placeholder="e.g. DevFolio Starter" /></label>
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Product URL slug<input required name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className={field} placeholder="devfolio-starter" /><span className="text-xs font-normal text-[#98858c]">Lowercase letters, numbers and hyphens only.</span></label>
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Category<select name="category_id" defaultValue="" className={field}><option value="">Uncategorised</option>{categories?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><span className="text-xs font-normal text-[#98858c]">Manage categories from the Categories section.</span></label>
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Short description<textarea name="short_description" maxLength={300} rows={2} className={field} placeholder="A concise summary customers will see in the catalogue." /></label>
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Full description<textarea name="description" maxLength={20000} rows={5} className={field} placeholder="Explain what is included in this digital product." /></label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Current price (₦)<input required name="current_price" type="number" min="0" step="0.01" className={field} placeholder="5000" /></label>
          <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Old price (₦)<input name="old_price" type="number" min="0" step="0.01" className={field} placeholder="Optional" /></label>
        </div>
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Affiliate commission (%)<input name="commission_percent" type="number" min="0" max="100" step="0.01" defaultValue="0" className={field} /><span className="text-xs font-normal text-[#98858c]">Promoter commissions will be created only after payment verification is connected.</span></label>
        <label className="grid gap-2 text-sm font-semibold text-[#49343d]">Publishing status<select name="status" defaultValue="draft" className={field}><option value="draft">Save as draft</option><option value="published">Publish immediately</option></select></label>
        <div className="mt-2 flex flex-wrap gap-3"><button type="submit" className="inline-flex min-h-11 items-center rounded-sm bg-[#761635] px-5 text-sm font-bold text-white hover:bg-[#8b1d40]">Save product</button><Link href="/admin/products" className="inline-flex min-h-11 items-center rounded-sm border border-[#eadfe3] px-5 text-sm font-bold text-[#654b55]">Cancel</Link></div>
      </form>
    </main>
  );
}
