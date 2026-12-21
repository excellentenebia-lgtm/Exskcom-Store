import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: isOwner } = await supabase.rpc("is_store_owner");

  return (
    <main className="shell min-h-screen py-12">
      <header className="flex items-center justify-between border-b border-white/10 pb-6">
        <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
        <form action={signOut}><button className="secondary-button !min-h-10 !px-4 text-xs">Sign out</button></form>
      </header>
      <section className="py-14">
        <p className="eyebrow">Customer account</p>
        <h1 className="mt-3 text-4xl font-black">Welcome{user.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ""}.</h1>
        <p className="muted mt-3">Your account foundation is ready. Your purchased products and order history will appear here as commerce modules are connected.</p>
        {isOwner === true && <Link href="/admin" className="primary-button mt-6">Open store administration ↗</Link>}
        <div className="panel mt-8 max-w-2xl rounded-sm p-6">
          <p className="text-xs font-bold tracking-widest text-white/45">SIGNED IN AS</p>
          <p className="mt-2 break-all font-semibold">{user.email}</p>
        </div>
      </section>
    </main>
  );
}