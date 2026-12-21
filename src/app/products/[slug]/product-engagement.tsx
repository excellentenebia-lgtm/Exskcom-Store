"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ProductEngagement({ productId, slug }: { productId: string; slug: string }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active || !user) { setReady(true); return; }
      const [{ data: wishlist }, viewResult] = await Promise.all([
        supabase.from("customer_wishlist").select("id").eq("product_id", productId).maybeSingle(),
        supabase.from("recently_viewed_products").upsert(
          { user_id: user.id, product_id: productId, viewed_at: new Date().toISOString() },
          { onConflict: "user_id,product_id" }
        )
      ]);
      if (!active) return;
      setSaved(Boolean(wishlist));
      setReady(true);
      if (viewResult.error) console.error("Could not record recent product view.");
    }
    load().catch(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [productId]);

  async function toggleWishlist() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push(`/login?next=${encodeURIComponent(`/products/${slug}`)}`);
        return;
      }
      if (saved) {
        const { error } = await supabase.from("customer_wishlist").delete().eq("user_id", user.id).eq("product_id", productId);
        if (error) throw error;
        setSaved(false);
        setMessage("Removed from your wishlist.");
      } else {
        const { error } = await supabase.from("customer_wishlist").insert({ user_id: user.id, product_id: productId });
        if (error) throw error;
        setSaved(true);
        setMessage("Saved to your wishlist.");
      }
    } catch {
      setMessage("We couldn't update your wishlist. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      <button type="button" onClick={toggleWishlist} disabled={busy || !ready} aria-pressed={saved}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-rose-400/35 px-4 text-sm font-bold text-rose-200 transition-colors hover:bg-rose-500/10 disabled:opacity-50">
        <span aria-hidden="true">{saved ? "♥" : "♡"}</span>
        {busy ? "Please wait…" : saved ? "Saved to wishlist" : "Add to wishlist"}
      </button>
      {message && <p role="status" className="mt-2 text-xs text-white/60">{message}</p>}
    </div>
  );
}
