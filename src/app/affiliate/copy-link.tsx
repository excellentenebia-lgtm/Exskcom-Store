"use client";

import { useState } from "react";

export function CopyAffiliateLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return <div className="flex flex-wrap items-center gap-2">
    <span className="min-w-0 flex-1 break-all font-mono text-xs text-rose-200">{url}</span>
    <button type="button" onClick={copy} className="min-h-9 rounded-sm border border-white/20 px-3 text-xs font-bold text-white hover:bg-white/10">{copied ? "Copied" : "Copy link"}</button>
  </div>;
}
