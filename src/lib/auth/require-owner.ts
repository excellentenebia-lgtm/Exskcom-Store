import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireStoreOwner() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/login?next=/admin");

  const { data: isOwner, error: roleError } = await supabase.rpc("is_store_owner");
  if (roleError || isOwner !== true) redirect("/account?notice=admin-access-required");
  return { supabase, user };
}
