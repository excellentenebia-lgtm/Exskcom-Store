import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const highlights = [
  { number: "01", title: "Digital products", copy: "Practical downloads, templates, guides and resources in one focused marketplace." },
  { number: "02", title: "Affiliate earning", copy: "Promote approved products with trackable links and transparent commission records." },
  { number: "03", title: "Secure access", copy: "Verified purchases unlock private downloads in your personal digital library." }
];

export default async function HomePage() {
  let communityUrl: string | null = null;
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data } = await supabase.from("store_settings").select("whatsapp_community_url").eq("id", true).maybeSingle();
    communityUrl = data?.whatsapp_community_url || null;
  }
  return (
    <main>
      <header className="shell flex items-center justify-between py-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Exskcom Store home">
          <span className="grid h-10 w-10 place-items-center rounded-sm bg-gradient-to-br from-rose-700 to-red-500 text-lg font-black">E</span>
          <span className="text-sm font-black tracking-[.16em]">EXSKCOM <span className="text-rose-400">STORE</span></span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-semibold">
          <Link className="hidden text-white/70 hover:text-white sm:inline" href="#features">Why Exskcom</Link>
          <Link className="secondary-button !min-h-10 !px-4 text-xs" href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="shell grid min-h-[650px] items-center gap-10 py-20 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="eyebrow mb-6">A smarter digital marketplace</p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-[-.055em] sm:text-6xl lg:text-7xl">
            Discover tools.<br />
            <span className="bg-gradient-to-r from-rose-300 via-red-400 to-rose-600 bg-clip-text text-transparent">Unlock possibility.</span>
          </h1>
          <p className="muted mt-7 max-w-xl text-base leading-8 sm:text-lg">
            Explore useful digital products from anywhere in the world, view prices in your local currency and access your purchases securely.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/products" className="primary-button">Explore products <span aria-hidden>↗</span></Link>
            <Link href="/register" className="secondary-button">Create an account</Link>\n            <Link href="/affiliate/register" className="secondary-button">Become a Promoter</Link>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold tracking-wide text-white/55">
            <span>SECURE DIGITAL ACCESS</span><span>LOCAL CURRENCY DISPLAY</span><span>BUILT FOR MOBILE</span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-8 rounded-full bg-rose-900/20 blur-3xl" />
          <div className="panel relative overflow-hidden rounded-sm p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <span className="eyebrow">The Exskcom experience</span>
              <span className="h-2 w-2 rounded-full bg-rose-400 shadow-[0_0_16px_#fb456e]" />
            </div>
            <div className="py-10">
              <p className="text-xs font-bold tracking-[.2em] text-white/45">YOUR NEXT IDEA STARTS HERE</p>
              <p className="mt-4 text-4xl font-black leading-tight tracking-tight">Knowledge is<br /><span className="text-rose-400">an advantage.</span></p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-white/10 bg-white/[.035] p-4"><p className="text-2xl font-black">PDF</p><p className="mt-1 text-xs text-white/50">Guides & ebooks</p></div>
                <div className="rounded-sm border border-white/10 bg-white/[.035] p-4"><p className="text-2xl font-black">ZIP</p><p className="mt-1 text-xs text-white/50">Templates & tools</p></div>
                <div className="rounded-sm border border-white/10 bg-white/[.035] p-4"><p className="text-2xl font-black">PLAY</p><p className="mt-1 text-xs text-white/50">Video resources</p></div>
                <div className="rounded-sm border border-white/10 bg-white/[.035] p-4"><p className="text-2xl font-black">GO</p><p className="mt-1 text-xs text-white/50">Instant library</p></div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/45"><span>EXSKCOM DIGITAL COMMERCE</span><span>01 / 04</span></div>
          </div>
        </div>
      </section>

      <section id="features" className="shell pb-24">
        <div className="mb-8 max-w-xl"><p className="eyebrow">Built around value</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Everything you need.<br />Nothing weighing you down.</h2></div>
        <div className="grid gap-3 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.number} className="panel rounded-sm p-6">
              <p className="text-xs font-black tracking-widest text-rose-400">{item.number}</p>
              <h3 className="mt-8 text-xl font-extrabold">{item.title}</h3>
              <p className="muted mt-3 text-sm leading-7">{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10">
        <div className="shell flex flex-col gap-3 py-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Exskcom Store. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4"><span>Digital products. Practical value. Secure access.</span>{communityUrl && <a href={communityUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-rose-300 hover:text-white">Join WhatsApp Community ↗</a>}</div>
        </div>
      </footer>
    </main>
  );
}