"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function ProductFileUpload({ productId, currentPath }: { productId: string; currentPath: string | null }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function upload() {
    if (!file || busy) return;
    setBusy(true); setMessage(""); setError(false);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "";
      const allowed = new Set(["pdf", "zip", "mp4", "txt"]);
      const mime = new Set(["application/pdf", "application/zip", "application/x-zip-compressed", "application/octet-stream", "video/mp4", "text/plain"]);
      if (!allowed.has(extension) || !mime.has(file.type) || file.size > 500 * 1024 * 1024) {
        throw new Error("Choose a PDF, ZIP, MP4 or TXT file up to 500 MB.");
      }
      const supabase = createClient();
      const { data: current, error: readError } = await supabase.from("products").select("id,file_storage_path").eq("id", productId).single();
      if (readError || !current) throw new Error("Product access could not be verified. Refresh and sign in again.");
      const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100);
      const path = productId + "/" + crypto.randomUUID() + "-" + safeName;
      const { error: uploadError } = await supabase.storage.from("store-products").upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (uploadError) throw new Error(uploadError.message);
      const { error: updateError } = await supabase.from("products").update({ file_storage_path: path, file_type: file.type || "application/octet-stream", updated_at: new Date().toISOString() }).eq("id", productId);
      if (updateError) {
        await supabase.storage.from("store-products").remove([path]);
        throw new Error(updateError.message);
      }
      if (current.file_storage_path) await supabase.storage.from("store-products").remove([current.file_storage_path]);
      setMessage("File uploaded and attached securely.");
      setFile(null);
      window.location.reload();
    } catch (err) {
      setError(true);
      setMessage(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally { setBusy(false); }
  }

  return <div className="mt-4 grid gap-3">
    <input type="file" accept=".pdf,.zip,.mp4,.txt,application/pdf,application/zip,video/mp4,text/plain" onChange={(event) => setFile(event.target.files?.[0] || null)} className="block w-full text-sm text-[#725965] file:mr-3 file:rounded-sm file:border-0 file:bg-[#f8edf1] file:px-4 file:py-3 file:text-xs file:font-bold file:text-[#811b3d]" />
    {file && <p className="text-xs text-[#725965]">{file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB</p>}
    {message && <p role="status" className={error ? "text-sm text-red-700" : "text-sm text-emerald-700"}>{message}</p>}
    <button type="button" disabled={!file || busy} onClick={upload} className="min-h-11 rounded-sm border border-[#eadfe3] px-5 text-sm font-bold text-[#654b55] hover:bg-[#faf6f7] disabled:opacity-40">{busy ? "Uploading…" : "Upload / replace file"}</button>
  </div>;
}
