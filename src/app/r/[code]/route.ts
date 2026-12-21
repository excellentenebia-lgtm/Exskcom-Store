import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const country = request.headers.get("x-vercel-ip-country") || null;
  const supabase = await createClient();
  const { data: slug, error } = await supabase.rpc("record_promoter_click", {
    p_code: code.toUpperCase(),
    p_country_code: country
  });
  if (error || !slug || typeof slug !== "string") {
    return NextResponse.redirect(new URL("/products", request.url));
  }
  const response = NextResponse.redirect(new URL("/products/" + encodeURIComponent(slug), request.url));
  response.cookies.set("exskcom_promoter_code", code.toUpperCase(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return response;
}
