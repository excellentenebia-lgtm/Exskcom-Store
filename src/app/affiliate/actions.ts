"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createMyProductLink(formData: FormData) {
  const productId = String(formData.get("product_id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(productId)) redirect("/affiliate?error=product");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/affiliate");

  const { data: promoter } = await supabase.from("promoters")
    .select("id,status").eq("user_id", user.id).maybeSingle();
  if (!promoter || promoter.status !== "active") redirect("/affiliate?error=account");

  const { data: membershipRows } = await supabase.rpc("get_my_affiliate_membership");
  if (!membershipRows?.[0]?.is_active) redirect("/affiliate?payment=membership-required");

  const { data: product } = await supabase.from("products")
    .select("id,status").eq("id", productId).maybeSingle();
  if (!product || product.status !== "published") redirect("/affiliate?error=product");

  const { data: existing } = await supabase.from("promoter_links")
    .select("id,code").eq("promoter_id", promoter.id).eq("product_id", productId).maybeSingle();
  if (existing) redirect("/affiliate?link=existing");

  const code = crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();
  const { error } = await supabase.from("promoter_links").insert({
    promoter_id: promoter.id, product_id: productId, code
  });
  if (error) {
    const { data: raced } = await supabase.from("promoter_links")
      .select("id").eq("promoter_id", promoter.id).eq("product_id", productId).maybeSingle();
    if (!raced) redirect("/affiliate?error=link");
  }
  revalidatePath("/affiliate");
  redirect("/affiliate?link=created");
}
