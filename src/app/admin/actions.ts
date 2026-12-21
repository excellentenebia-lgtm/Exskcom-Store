"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStoreOwner } from "@/lib/auth/require-owner";

const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  short_description: z.string().trim().max(300).optional(),
  description: z.string().trim().max(20000).optional(),
  current_price: z.number().finite().min(0).max(100000000),
  old_price: z.number().finite().min(0).max(100000000).nullable(),
  commission_percent: z.number().finite().min(0).max(100),
  status: z.enum(["draft", "published"])
});

export async function createProduct(formData: FormData) {
  const oldPriceText = String(formData.get("old_price") || "").trim();
  const parsed = productSchema.safeParse({
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    short_description: String(formData.get("short_description") || ""),
    description: String(formData.get("description") || ""),
    current_price: Number(formData.get("current_price")),
    old_price: oldPriceText ? Number(oldPriceText) : null,
    commission_percent: Number(formData.get("commission_percent") || 0),
    status: String(formData.get("status") || "draft")
  });

  if (!parsed.success) redirect("/admin/products/new?error=validation");
  const { supabase, user } = await requireStoreOwner();
  const values = parsed.data;
  const { error } = await supabase.from("products").insert({
    name: values.name,
    slug: values.slug,
    short_description: values.short_description || null,
    description: values.description || null,
    current_price_kobo: Math.round(values.current_price * 100),
    old_price_kobo: values.old_price === null ? null : Math.round(values.old_price * 100),
    affiliate_commission_bps: Math.round(values.commission_percent * 100),
    status: values.status,
    published_at: values.status === "published" ? new Date().toISOString() : null,
    created_by: user.id
  });

  if (error) redirect("/admin/products/new?error=" + (error.code === "23505" ? "slug-exists" : "save"));
  revalidatePath("/admin");
  revalidatePath("/products");
  redirect("/admin?created=1");
}


const updateProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  short_description: z.string().trim().max(300),
  description: z.string().trim().max(20000),
  current_price: z.number().finite().min(0).max(100000000),
  old_price: z.number().finite().min(0).max(100000000).nullable(),
  commission_percent: z.number().finite().min(0).max(100),
  status: z.enum(["draft", "scheduled", "published", "archived"])
});

export async function updateProduct(formData: FormData) {
  const oldPriceText = String(formData.get("old_price") || "").trim();
  const parsed = updateProductSchema.safeParse({
    id: String(formData.get("id") || ""),
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    short_description: String(formData.get("short_description") || ""),
    description: String(formData.get("description") || ""),
    current_price: Number(formData.get("current_price")),
    old_price: oldPriceText ? Number(oldPriceText) : null,
    commission_percent: Number(formData.get("commission_percent") || 0),
    status: String(formData.get("status") || "draft")
  });
  if (!parsed.success) redirect("/admin/products?error=validation");
  const { supabase } = await requireStoreOwner();
  const v = parsed.data;
  const { error } = await supabase.from("products").update({
    name: v.name, slug: v.slug, short_description: v.short_description || null,
    description: v.description || null, current_price_kobo: Math.round(v.current_price * 100),
    old_price_kobo: v.old_price === null ? null : Math.round(v.old_price * 100),
    affiliate_commission_bps: Math.round(v.commission_percent * 100),
    status: v.status, published_at: v.status === "published" ? new Date().toISOString() : null,
    updated_at: new Date().toISOString()
  }).eq("id", v.id);
  if (error) redirect("/admin/products/" + v.id + "/edit?error=" + (error.code === "23505" ? "slug-exists" : "save"));
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products/" + v.id + "/edit?saved=1");
}

export async function uploadProductFile(formData: FormData) {
  const { supabase } = await requireStoreOwner();
  const productId = String(formData.get("product_id") || "");
  const file = formData.get("file");
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !(file instanceof File) || file.size < 1 || file.size > 500 * 1024 * 1024) {
    redirect("/admin/products/" + productId + "/edit?fileError=invalid");
  }
  const allowed = new Set(["application/pdf", "application/zip", "application/x-zip-compressed", "application/octet-stream", "video/mp4", "text/plain"]);
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  const allowedExtensions = new Set(["pdf", "zip", "mp4", "txt"]);
  if (!allowed.has(file.type) || !allowedExtensions.has(extension)) {
    redirect("/admin/products/" + productId + "/edit?fileError=type");
  }
  const { data: product, error: productError } = await supabase.from("products").select("id,file_storage_path").eq("id", productId).maybeSingle();
  if (productError || !product) redirect("/admin/products?error=not-found");
  const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100);
  const path = productId + "/" + crypto.randomUUID() + "-" + safeName;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from("store-products").upload(path, bytes, {
    contentType: file.type || "application/octet-stream",
    upsert: false
  });
  if (uploadError) redirect("/admin/products/" + productId + "/edit?fileError=upload");
  const { error: updateError } = await supabase.from("products").update({
    file_storage_path: path,
    file_type: file.type || "application/octet-stream",
    updated_at: new Date().toISOString()
  }).eq("id", productId);
  if (updateError) {
    await supabase.storage.from("store-products").remove([path]);
    redirect("/admin/products/" + productId + "/edit?fileError=save");
  }
  if (product.file_storage_path) await supabase.storage.from("store-products").remove([product.file_storage_path]);
  revalidatePath("/admin/products/" + productId + "/edit");
  revalidatePath("/admin/products");
  redirect("/admin/products/" + productId + "/edit?fileSaved=1");
}
