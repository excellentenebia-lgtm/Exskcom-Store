import Link from "next/link";
import { requireStoreOwner } from "@/lib/auth/require-owner";
import { signOut } from "@/app/auth/actions";

const navigation = [
  { href: "/admin", label: "Overview", mark: "▦" },
  { href: "/admin/products", label: "Products", mark: "◇" },
  { href: "/admin/categories", label: "Categories", mark: "▤" },
  { href: "/admin/orders", label: "Orders", mark: "↗" },
  { href: "/admin/customers", label: "Customers", mark: "◎" },
  { href: "/admin/promoters", label: "Promoters", mark: "↗" },
  { href: "/admin/reports", label: "Reports", mark: "▤" },
  { href: "/admin/settings", label: "Settings", mark: "⚙" }
];

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = await requireStoreOwner();
  return (
    <div className="min-h-screen bg-[#f7f5f4] text-[#24151b]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[250px] flex-col border-r border-[#eadfe3] bg-white px-5 py-6 lg:flex">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-sm bg-[#68132f] text-lg font-black text-white">E</span>
          <span className="text-xs font-black tracking-[.16em]">EXSKCOM <span className="text-[#a51d46]">STORE</span></span>
        </Link>
        <p className="mb-3 mt-12 px-3 text-[10px] font-black uppercase tracking-[.2em] text-[#a18b93]">Workspace</p>
        <nav className="grid gap-1">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className="flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-semibold text-[#69545c] transition-colors hover:bg-[#f8edf1] hover:text-[#781536]">
              <span className="w-5 text-center text-base text-[#9b3154]">{item.mark}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-sm bg-[#f8f1f3] p-4">
          <p className="text-[10px] font-black uppercase tracking-[.16em] text-[#9b3154]">Owner access</p>
          <p className="mt-2 break-all text-xs font-semibold text-[#50343e]">{user.email}</p>
          <p className="mt-1 text-[11px] text-[#927b84]">Private administration</p>
        </div>
        <form action={signOut} className="mt-4">
          <button className="w-full rounded-sm border border-[#eadfe3] px-3 py-3 text-left text-xs font-bold text-[#6b4b57] hover:bg-[#faf6f7]">Sign out ↗</button>
        </form>
      </aside>

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-10 flex min-h-[68px] items-center justify-between border-b border-[#eadfe3] bg-white/95 px-5 backdrop-blur sm:px-8">
          <Link href="/admin" className="text-xs font-black tracking-[.15em] lg:hidden">EXSKCOM <span className="text-[#a51d46]">ADMIN</span></Link>
          <div className="hidden text-xs font-semibold text-[#8a747c] lg:block">STORE MANAGEMENT / OWNER WORKSPACE</div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-xs font-semibold text-[#745d66] sm:inline">{user.email}</span>
            <span className="rounded-sm bg-[#f8edf1] px-3 py-2 text-[10px] font-black uppercase tracking-wider text-[#811b3d]">Owner</span>
            <form action={signOut} className="lg:hidden"><button className="text-xs font-bold text-[#7d2947]">Sign out</button></form>
          </div>
        </header>
        <nav className="grid grid-cols-4 border-b border-[#eadfe3] bg-white px-2 py-2 lg:hidden">
          {navigation.map((item) => <Link key={item.href} href={item.href} className="rounded-sm px-1 py-2 text-center text-[11px] font-bold text-[#765c66] hover:bg-[#f8edf1] hover:text-[#811b3d]">{item.label}</Link>)}
        </nav>
        {children}
      </div>
    </div>
  );
}
