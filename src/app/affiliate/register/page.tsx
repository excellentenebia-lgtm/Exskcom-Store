import Link from "next/link";
import { affiliateSignUp } from "@/app/auth/actions";

export const metadata = { title: "Become an affiliate" };

export default async function AffiliateRegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  return <main className="shell grid min-h-screen place-items-center py-12">
    <section className="panel w-full max-w-md rounded-sm p-7 sm:p-9">
      <Link href="/" className="text-xs font-black tracking-[.18em] text-rose-300">EXSKCOM STORE</Link>
      <p className="eyebrow mt-8">Affiliate programme</p>
      <h1 className="mt-3 text-3xl font-black">Create your affiliate account.</h1>
      <p className="muted mt-2 text-sm leading-6">Get your own dashboard and permanent product links. You can sign in again any time to copy the same links.</p>
      {params.error && <p role="alert" className="mt-5 rounded-sm border border-rose-500/30 bg-rose-950/40 p-3 text-sm text-rose-200">Please check your details and try again. Your password must contain at least 10 characters.</p>}
      <form action={affiliateSignUp} className="mt-7 grid gap-4">
        <label className="grid gap-2 text-sm font-semibold">Full name<input required name="full_name" autoComplete="name" minLength={2} className="min-h-12 rounded-sm border border-white/15 bg-black/20 px-3 outline-none focus:border-rose-400" /></label>
        <label className="grid gap-2 text-sm font-semibold">Email address<input required type="email" name="email" autoComplete="email" className="min-h-12 rounded-sm border border-white/15 bg-black/20 px-3 outline-none focus:border-rose-400" /></label>
        <label className="grid gap-2 text-sm font-semibold">Password<input required type="password" name="password" autoComplete="new-password" minLength={10} className="min-h-12 rounded-sm border border-white/15 bg-black/20 px-3 outline-none focus:border-rose-400" /><span className="text-xs font-normal text-white/45">At least 10 characters.</span></label>
        <button className="primary-button mt-2 w-full" type="submit">Create affiliate account</button>
      </form>
      <p className="muted mt-6 text-sm">Already have an account? <Link className="font-bold text-rose-300" href="/login?next=/affiliate">Sign in</Link></p>
      <Link className="mt-4 inline-block text-xs text-white/50 hover:text-white" href="/products">← Back to store</Link>
    </section>
  </main>;
}
