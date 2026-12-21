import Link from "next/link";
import { signIn } from "@/app/auth/actions";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string; next?: string }> }) {
  const params = await searchParams;
  const nextPath = params.next && params.next.startsWith("/") && !params.next.startsWith("//") ? params.next : "/account";
  return (
    <main className="shell grid min-h-screen place-items-center py-12">
      <section className="panel w-full max-w-md rounded-sm p-7 sm:p-9">
        <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
        <h1 className="mt-8 text-3xl font-black">Welcome back.</h1>
        <p className="muted mt-2 text-sm">Sign in to access your account and purchases.</p>
        {params.error && <p role="alert" className="mt-5 rounded-sm border border-rose-500/30 bg-rose-950/40 p-3 text-sm text-rose-200">{params.error === "credentials" ? "Email or password is incorrect." : "Enter your email and password."}</p>}
        {params.message === "check-email" && <p className="mt-5 rounded-sm border border-emerald-500/30 bg-emerald-950/30 p-3 text-sm text-emerald-200">Check your email to confirm your account, then sign in.</p>}
        <form action={signIn} className="mt-7 grid gap-4">
          <input type="hidden" name="next" value={nextPath} />
          <label className="grid gap-2 text-sm font-semibold">Email address<input required type="email" name="email" autoComplete="email" className="min-h-12 rounded-sm border border-white/15 bg-black/20 px-3 outline-none focus:border-rose-400" /></label>
          <label className="grid gap-2 text-sm font-semibold">Password<input required type="password" name="password" autoComplete="current-password" className="min-h-12 rounded-sm border border-white/15 bg-black/20 px-3 outline-none focus:border-rose-400" /></label>
          <button className="primary-button mt-2 w-full" type="submit">Sign in</button>
        </form>
        <p className="muted mt-6 text-sm">New to Exskcom? <Link className="font-bold text-rose-300" href="/register">Create an account</Link></p>
        <Link className="mt-4 inline-block text-xs text-white/50 hover:text-white" href="/">← Back to store</Link>
      </section>
    </main>
  );
}
