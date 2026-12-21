import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";
import { createProduct } from "@/app/admin/actions";

export const metadata = { title: "Add a product" };
export const dynamic = "force-dynamic";

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireStoreOwner();
  const params = await searchParams;
  const errorMessage = params.error === "slug-exists"
    ? "That product URL is already in use. Choose a different URL."
    : params.error ? "Please check the form fields and try again." : "";

  return (
    <main className="shell min-h-screen py-8">
      <header className="border-b border-white/10 pb-6"><Link href="/admin" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE / ADMIN</Link></header>
      <section className="mx-auto max-w-3xl py-10">
        <Link href="/admin" className="text-sm text-white/55 hover:text-white">← Back to dashboard</Link>
        <p className="eyebrow mt-8">Product management</p>
        <h1 className="mt-3 text-4xl font-black">Add a product.</h1>
        <p className="muted mt-3 text-sm leading-6">Enter the product details and pricing. A draft stays hidden from customers until you publish it.</p>
        {errorMessage && <p role="alert" className="mt-6 border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">{errorMessage}</p>}
        <form action={createProduct} className="panel mt-8 grid gap-5 rounded-sm p-6">
          <label className="grid gap-2 text-sm font-semibold">Product name<input required name="name" maxLength={160} className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" placeholder="e.g. DevFolio Starter" /></label>
          <label className="grid gap-2 text-sm font-semibold">Product URL slug<input required name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" placeholder="devfolio-starter" /><span className="muted text-xs">Lowercase letters, numbers and hyphens only.</span></label>
          <label className="grid gap-2 text-sm font-semibold">Short description<textarea name="short_description" maxLength={300} rows={2} className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" placeholder="A concise summary customers will see in the catalogue." /></label>
          <label className="grid gap-2 text-sm font-semibold">Full description<textarea name="description" maxLength={20000} rows={5} className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" placeholder="Explain what is included in this digital product." /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold">Current price (₦)<input required name="current_price" type="number" min="0" step="0.01" className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" placeholder="5000" /></label>
            <label className="grid gap-2 text-sm font-semibold">Old price (₦)<input name="old_price" type="number" min="0" step="0.01" className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" placeholder="Optional" /></label>
          </div>
          <label className="grid gap-2 text-sm font-semibold">Affiliate commission (%)<input name="commission_percent" type="number" min="0" max="100" step="0.01" defaultValue="0" className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white" /><span className="muted text-xs">Calculated from the actual selling price when affiliate sales are enabled.</span></label>
          <label className="grid gap-2 text-sm font-semibold">Publishing status<select name="status" defaultValue="draft" className="rounded-sm border border-white/15 bg-black/20 px-4 py-3 text-white"><option value="draft">Save as draft</option><option value="published">Publish immediately</option></select></label>
          <div className="mt-2 flex flex-wrap gap-3"><button type="submit" className="primary-button">Save product</button><Link href="/admin" className="secondary-button">Cancel</Link></div>
        </form>
      </section>
    </main>
  );
}
