import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";
import { createCategory } from "@/app/admin/actions";

export const metadata = { title: "Product categories" };
export const dynamic = "force-dynamic";

const field = "w-full rounded-sm border border-[#e7dce0] bg-white px-4 py-3 text-sm text-[#2b1720] outline-none focus:border-[#a12b50]";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ error?: string; created?: string }> }) {
  const [{ supabase }, params] = await Promise.all([requireStoreOwner(), searchParams]);
  const { data: categories } = await supabase.from("categories").select("id,name,slug,description,is_active,sort_order,created_at").order("sort_order").order("name");
  const error = params.error === "slug-exists" ? "That category URL is already in use." : params.error ? "The category could not be saved. Check the details and try again." : "";
  return <main className="mx-auto max-w-[1100px] px-5 py-8 sm:px-8 sm:py-10">
    <Link href="/admin/products" className="text-sm font-semibold text-[#8a2445]">← Back to products</Link>
    <p className="mt-8 text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Catalogue structure</p>
    <h1 className="mt-2 text-3xl font-black">Product categories<span className="text-[#a12b50]">.</span></h1>
    <p className="mt-2 text-sm text-[#88747c]">Organise your digital products so customers can find what they need faster.</p>
    {params.created && <p role="status" className="mt-5 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Category created successfully.</p>}
    {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    <div className="mt-7 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <form action={createCategory} className="grid content-start gap-4 rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-6">
        <h2 className="text-lg font-black">Add category</h2>
        <label className="grid gap-2 text-sm font-semibold">Category name<input name="name" required minLength={2} maxLength={100} className={field} placeholder="Website templates" /></label>
        <label className="grid gap-2 text-sm font-semibold">URL slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} className={field} placeholder="website-templates" /></label>
        <label className="grid gap-2 text-sm font-semibold">Description<textarea name="description" rows={3} maxLength={500} className={field} placeholder="What customers can find in this category." /></label>
        <button className="min-h-11 rounded-sm bg-[#761635] px-5 text-sm font-bold text-white">Create category</button>
      </form>
      <section className="rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-black">All categories</h2><span className="text-xs text-[#88747c]">{categories?.length || 0} total</span></div>
        {!categories?.length ? <p className="mt-6 text-sm text-[#88747c]">No categories yet. Create your first category to organise the catalogue.</p> : <div className="mt-4 divide-y divide-[#f0e8eb]">{categories.map((category) => <div key={category.id} className="py-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{category.name}</p><span className={"rounded-sm px-2.5 py-1 text-[10px] font-black uppercase " + (category.is_active ? "bg-emerald-50 text-emerald-700" : "bg-[#f3eef0] text-[#88747c]")}>{category.is_active ? "Active" : "Inactive"}</span></div><p className="mt-1 text-xs text-[#98858c]">/{category.slug}</p>{category.description && <p className="mt-2 text-sm text-[#88747c]">{category.description}</p>}</div>)}</div>}
      </section>
    </div>
  </main>;
}
