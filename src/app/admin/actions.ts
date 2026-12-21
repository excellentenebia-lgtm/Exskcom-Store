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
