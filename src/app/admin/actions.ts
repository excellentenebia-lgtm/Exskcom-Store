"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStoreOwner } from "@/lib/auth/require-owner";

const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500)
});

export async function createCategory(formData: FormData) {
  const parsed = categorySchema.safeParse({
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    description: String(formData.get("description") || "")
  });
  if (!parsed.success) redirect("/admin/categories?error=validation");
  const { supabase } = await requireStoreOwner();
  const { error } = await supabase.from("categories").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    is_active: true,
    sort_order: 0
  });
  if (error) redirect("/admin/categories?error=" + (error.code === "23505" ? "slug-exists" : "save"));
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products/new");
  revalidatePath("/products");
  redirect("/admin/categories?created=1");
}

const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category_id: z.string().uuid().nullable(),
  short_description: z.string().trim().max(300).optional(),
  description: z.string().trim().max(20000).optional(),
  current_price: z.number().finite().min(0).max(100000000),
  old_price: z.number().finite().min(0).max(100000000).nullable(),
  commission_percent: z.number().finite().min(0).max(100),
  status: z.enum(["draft", "published"])
});

export async function createProduct(formData: FormData) {
  const oldPriceText = String(formData.get("old_price") || "").trim();
  const categoryText = String(formData.get("category_id") || "").trim();
  const parsed = productSchema.safeParse({
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    category_id: categoryText || null,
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
  if (values.category_id) {
    const { data: category } = await supabase.from("categories").select("id").eq("id", values.category_id).eq("is_active", true).maybeSingle();
    if (!category) redirect("/admin/products/new?error=category");
  }
  const { error } = await supabase.from("products").insert({
    name: values.name,
    slug: values.slug,
    category_id: values.category_id,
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
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin?created=1");
}

const updateProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category_id: z.string().uuid().nullable(),
  short_description: z.string().trim().max(300),
  description: z.string().trim().max(20000),
  current_price: z.number().finite().min(0).max(100000000),
  old_price: z.number().finite().min(0).max(100000000).nullable(),
  commission_percent: z.number().finite().min(0).max(100),
  status: z.enum(["draft", "scheduled", "published", "archived"])
});

export async function updateProduct(formData: FormData) {
  const oldPriceText = String(formData.get("old_price") || "").trim();
  const categoryText = String(formData.get("category_id") || "").trim();
  const parsed = updateProductSchema.safeParse({
    id: String(formData.get("id") || ""),
    name: String(formData.get("name") || ""),
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    category_id: categoryText || null,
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
  if (v.category_id) {
    const { data: category } = await supabase.from("categories").select("id").eq("id", v.category_id).eq("is_active", true).maybeSingle();
    if (!category) redirect("/admin/products/" + v.id + "/edit?error=category");
  }
  const { error } = await supabase.from("products").update({
    name: v.name, slug: v.slug, category_id: v.category_id,
    short_description: v.short_description || null,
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

const promoterSchema = z.object({
  full_name: z.string().trim().min(2).max(160),
  contact_email: z.string().trim().email().max(254).or(z.literal("")),
  contact_phone: z.string().trim().max(40),
  notes: z.string().trim().max(1000)
});

export async function createPromoter(formData: FormData) {
  const parsed = promoterSchema.safeParse({
    full_name: String(formData.get("full_name") || ""),
    contact_email: String(formData.get("contact_email") || ""),
    contact_phone: String(formData.get("contact_phone") || ""),
    notes: String(formData.get("notes") || "")
  });
  if (!parsed.success) redirect("/admin/promoters?error=validation");
  const { supabase } = await requireStoreOwner();
  const { error } = await supabase.from("promoters").insert({
    full_name: parsed.data.full_name,
    contact_email: parsed.data.contact_email || null,
    contact_phone: parsed.data.contact_phone || null,
    notes: parsed.data.notes || null
  });
  if (error) redirect("/admin/promoters?error=save");
  revalidatePath("/admin/promoters");
  redirect("/admin/promoters?created=1");
}

export async function createPromoterLink(formData: FormData) {
  const promoterId = String(formData.get("promoter_id") || "");
  const productId = String(formData.get("product_id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(promoterId) || !/^[0-9a-f-]{36}$/i.test(productId)) redirect("/admin/promoters?error=validation");
  const { supabase } = await requireStoreOwner();
  const [{ data: promoter }, { data: product }] = await Promise.all([
    supabase.from("promoters").select("id,status").eq("id", promoterId).maybeSingle(),
    supabase.from("products").select("id,status").eq("id", productId).maybeSingle()
  ]);
  if (!promoter || promoter.status !== "active" || !product || product.status !== "published") redirect("/admin/promoters?error=invalid-link-target");
  const { data: existing } = await supabase.from("promoter_links").select("id").eq("promoter_id", promoterId).eq("product_id", productId).maybeSingle();
  if (existing) redirect("/admin/promoters?linkCreated=1");
  const code = crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();
  const { error } = await supabase.from("promoter_links").insert({ promoter_id: promoterId, product_id: productId, code });
  if (error) {
    const { data: raced } = await supabase.from("promoter_links").select("id").eq("promoter_id", promoterId).eq("product_id", productId).maybeSingle();
    if (!raced) redirect("/admin/promoters?error=link-save");
  }
  revalidatePath("/admin/promoters");
  redirect("/admin/promoters?linkCreated=1");
}
