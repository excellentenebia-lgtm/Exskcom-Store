import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

type PaystackVerifyResponse = {
  status?: boolean;
  data?: {
    status?: string;
    reference?: string;
    amount?: number;
    currency?: string;
    customer?: { email?: string };
    id?: number;
    channel?: string;
    paid_at?: string;
    gateway_response?: string;
  };
};

export async function verifyAndActivateAffiliatePayment(reference: string) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("Paystack secret key is not configured.");
  const admin = createAdminClient();
  const { data: payment, error } = await admin.from("affiliate_membership_payments")
    .select("id,user_id,provider_reference,amount_kobo,currency,status")
    .eq("provider_reference", reference).eq("provider", "paystack").maybeSingle();
  if (error || !payment) return { ok: false as const, reason: "payment-not-found" };

  const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + secret },
    cache: "no-store"
  });
  const result = await response.json() as PaystackVerifyResponse;
  const data = result.data;
  if (!response.ok || !result.status || !data || data.status !== "success" ||
      data.reference !== payment.provider_reference ||
      Number(data.amount) !== Number(payment.amount_kobo) ||
      data.currency !== payment.currency.trim()) {
    return { ok: false as const, reason: "verification-failed" };
  }

  const { data: authUser, error: userError } = await admin.auth.admin.getUserById(payment.user_id);
  if (userError || !authUser.user?.email ||
      authUser.user.email.toLowerCase() !== String(data.customer?.email || "").toLowerCase()) {
    return { ok: false as const, reason: "customer-mismatch" };
  }

  const safePayload = {
    id: data.id ?? null,
    status: data.status,
    channel: data.channel ?? null,
    paid_at: data.paid_at ?? null,
    gateway_response: data.gateway_response ?? null,
    currency: data.currency,
    amount: data.amount
  };
  const { data: applied, error: applyError } = await admin.rpc("apply_affiliate_membership_payment", {
    p_payment_id: payment.id,
    p_reference: payment.provider_reference,
    p_amount_kobo: Number(data.amount),
    p_provider_payload: safePayload
  });
  if (applyError || applied !== true) return { ok: false as const, reason: "activation-failed" };
  return { ok: true as const };
}
