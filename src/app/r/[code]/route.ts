import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[a-f0-9]{12}$/i.test(code)) return NextResponse.redirect(new URL("/products", request.url));
  const supabase = await createClient();
  const { data: slug } = await supabase.rpc("get_active_promoter_product_slug", { p_code: code.toUpperCase() });
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) return NextResponse.redirect(new URL("/products", request.url));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.redirect(new URL("/products", request.url));
  const country = request.headers.get("x-vercel-ip-country") || null;
  const result = await fetch(url + "/functions/v1/record-promoter-click", {
    method: "POST",
    headers: { "content-type": "application/json", apikey: key, authorization: "Bearer " + key },
    body: JSON.stringify({ code: code.toUpperCase(), country }),
    cache: "no-store"
  }).catch(() => null);
  if (!result?.ok) return NextResponse.redirect(new URL("/products", request.url));
  const data = await result.json().catch(() => null) as { slug?: string } | null;
  if (data?.slug !== slug) return NextResponse.redirect(new URL("/products", request.url));
  const response = NextResponse.redirect(new URL("/products/" + slug, request.url));
  response.cookies.set("exskcom_promoter_code", code.toUpperCase(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7
  });
  return response;
}
