import { NextRequest, NextResponse } from "next/server";
import { verifyAndActivateAffiliatePayment } from "@/lib/payments/paystack-membership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") || "";
  if (!/^[A-Za-z0-9.=\-_]{8,120}$/.test(reference)) {
    return NextResponse.redirect(new URL("/affiliate?payment=invalid-reference", request.url));
  }
  try {
    const result = await verifyAndActivateAffiliatePayment(reference);
    return NextResponse.redirect(new URL(result.ok ? "/affiliate?payment=success" : "/affiliate?payment=not-confirmed", request.url));
  } catch {
    return NextResponse.redirect(new URL("/affiliate?payment=verification-error", request.url));
  }
}
