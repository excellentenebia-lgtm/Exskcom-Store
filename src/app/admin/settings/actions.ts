"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStoreOwner } from "@/lib/auth/require-owner";

export async function saveCommunityLink(formData: FormData) {
  const raw = String(formData.get("whatsapp_community_url") || "").trim();
  let value: string | null = null;
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== "https:" || !["chat.whatsapp.com", "www.whatsapp.com"].includes(parsed.hostname)) {
        redirect("/admin/settings?error=url");
      }
      value = parsed.toString();
    } catch {
      redirect("/admin/settings?error=url");
    }
  }
  const { supabase } = await requireStoreOwner();
  const { error } = await supabase.from("store_settings").upsert({
    id: true, whatsapp_community_url: value, updated_at: new Date().toISOString()
  }, { onConflict: "id" });
  if (error) redirect("/admin/settings?error=save");
  revalidatePath("/", "layout");
  revalidatePath("/affiliate");
  redirect("/admin/settings?saved=1");
}
