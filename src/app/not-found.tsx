import Link from "next/link";

export default function NotFound() {
  return <main className="shell grid min-h-screen place-items-center text-center"><div><p className="eyebrow">404 / Not found</p><h1 className="mt-4 text-5xl font-black">This page isn&apos;t here.</h1><p className="muted mt-4">The page may have moved or the address may be incorrect.</p><Link href="/" className="primary-button mt-8">Return home</Link></div></main>;
}