"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://exskcom-store-exskcom-store.vercel.app";

export async function startAffiliateMembershipPayment(formData: FormData) {
  const plan = String(formData.get("plan") || "");
  if (plan !== "annual" && plan !== "ten_year") redirect("/affiliate?payment=invalid-plan");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login?next=/affiliate");

  const { data: promoter } = await supabase.from("promoters")
    .select("id,status").eq("user_id", user.id).maybeSingle();
  if (!promoter || promoter.status !== "active") redirect("/affiliate?payment=account-inactive");

  const { data: membership } = await supabase.from("affiliate_memberships")
    .select("years_paid").eq("promoter_id", promoter.id).maybeSingle();
  const amountKobo = plan === "ten_year" ? 3000000 : Number(membership?.years_paid || 0) === 0 ? 250000 : 500000;
  const reference = "EXSKM" + crypto.randomUUID().replaceAll("-", "").toUpperCase();
  const admin = createAdminClient();
  const { data: payment, error: insertError } = await admin.from("affiliate_membership_payments").insert({
    promoter_id: promoter.id, user_id: user.id, plan_key: plan,
    provider: "paystack", provider_reference: reference, amount_kobo: amountKobo, currency: "NGN"
  }).select("id").single();
  if (insertError || !payment) redirect("/affiliate?payment=setup-error");

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) redirect("/affiliate?payment=configuration-error");

  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: user.email,
      amount: amountKobo,
      currency: "NGN",
      reference,
      callback_url: siteUrl + "/api/payments/paystack/callback",
      metadata: { payment_id: payment.id, purpose: "affiliate_membership", plan }
    }),
    cache: "no-store"
  }).catch(() => null);
  const result = response ? await response.json().catch(() => null) as { status?: boolean; data?: { authorization_url?: string } } | null : null;
  if (!response?.ok || !result?.status || !result.data?.authorization_url ||
      !result.data.authorization_url.startsWith("https://checkout.paystack.com/")) {
    await admin.from("affiliate_membership_payments").update({ status: "failed" }).eq("id", payment.id);
    redirect("/affiliate?payment=initialize-failed");
  }
  redirect(result.data.authorization_url);
}
