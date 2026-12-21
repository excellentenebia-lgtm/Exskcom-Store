import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStoreOwner } from "@/lib/auth/require-owner";
import { updateProduct, uploadProductFile } from "@/app/admin/actions";

export const dynamic = "force-dynamic";
const field = "w-full rounded-sm border border-[#e7dce0] bg-white px-4 py-3 text-sm text-[#2b1720] outline-none focus:border-[#a12b50]";

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string; fileSaved?: string; fileError?: string }> }) {
  const [{ supabase }, { id }, query] = await Promise.all([requireStoreOwner(), params, searchParams]);
  const { data: product, error } = await supabase.from("products").select("id,name,slug,short_description,description,current_price_kobo,old_price_kobo,affiliate_commission_bps,status,file_storage_path,file_type").eq("id", id).maybeSingle();
  if (error || !product) notFound();
  const notice = query.saved ? "Product details updated." : query.fileSaved ? "Digital file uploaded securely." : "";
  const errorText = query.error === "slug-exists" ? "That product URL is already in use." : query.fileError === "type" ? "Choose a supported PDF, ZIP, MP4 or TXT file." : query.fileError ? "The file could not be saved. Check the file and try again." : query.error ? "The product could not be saved." : "";
  return <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
    <Link href="/admin/products" className="text-sm font-semibold text-[#8a2445]">← Back to products</Link>
    <p className="mt-8 text-[10px] font-black uppercase tracking-[.2em] text-[#a12b50]">Catalogue management</p>
    <h1 className="mt-2 text-3xl font-black">Edit product<span className="text-[#a12b50]">.</span></h1>
    {notice && <p role="status" className="mt-5 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
    {errorText && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-800">{errorText}</p>}
    <form action={updateProduct} className="mt-6 grid gap-5 rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-7">
      <input type="hidden" name="id" value={product.id} />
      <label className="grid gap-2 text-sm font-semibold">Product name<input name="name" required maxLength={160} defaultValue={product.name} className={field} /></label>
      <label className="grid gap-2 text-sm font-semibold">URL slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={product.slug} className={field} /></label>
      <label className="grid gap-2 text-sm font-semibold">Short description<textarea name="short_description" maxLength={300} rows={2} defaultValue={product.short_description || ""} className={field} /></label>
      <label className="grid gap-2 text-sm font-semibold">Full description<textarea name="description" maxLength={20000} rows={5} defaultValue={product.description || ""} className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">Price in NGN<input name="current_price" type="number" required min="0" step="0.01" defaultValue={(product.current_price_kobo / 100).toFixed(2)} className={field} /></label>
        <label className="grid gap-2 text-sm font-semibold">Old price in NGN<input name="old_price" type="number" min="0" step="0.01" defaultValue={product.old_price_kobo === null ? "" : (product.old_price_kobo / 100).toFixed(2)} className={field} /></label>
      </div>
      <label className="grid gap-2 text-sm font-semibold">Promoter commission (%)<input name="commission_percent" type="number" min="0" max="100" step="0.01" defaultValue={(product.affiliate_commission_bps / 100).toFixed(2)} className={field} /></label>
      <label className="grid gap-2 text-sm font-semibold">Status<select name="status" defaultValue={product.status} className={field}><option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option><option value="archived">Archived</option></select></label>
      <button className="min-h-11 rounded-sm bg-[#761635] px-5 text-sm font-bold text-white">Save product changes</button>
    </form>
    <section className="mt-5 rounded-sm border border-[#eadfe3] bg-white p-5 sm:p-7">
      <h2 className="text-xl font-black">Digital product file</h2>
      <p className="mt-2 text-sm leading-6 text-[#88747c]">Upload a private PDF, ZIP, MP4 or TXT file. The file is not publicly accessible; future purchase downloads will use short-lived signed links.</p>
      <p className="mt-4 text-xs font-semibold text-[#725965]">{product.file_storage_path ? "A product file is currently attached." : "No product file attached yet."}</p>
      <form action={uploadProductFile} className="mt-4 grid gap-3">
        <input type="hidden" name="product_id" value={product.id} />
        <input type="file" name="file" required accept=".pdf,.zip,.mp4,.txt,application/pdf,application/zip,video/mp4,text/plain" className="block w-full text-sm text-[#725965] file:mr-3 file:rounded-sm file:border-0 file:bg-[#f8edf1] file:px-4 file:py-3 file:text-xs file:font-bold file:text-[#811b3d]" />
        <p className="text-[11px] text-[#98858c]">Maximum size: 500 MB.</p>
        <button className="min-h-11 rounded-sm border border-[#eadfe3] px-5 text-sm font-bold text-[#654b55] hover:bg-[#faf6f7]">Upload / replace file</button>
      </form>
    </section>
  </main>;
}
