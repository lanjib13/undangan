"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyLinkButton({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/undangan/${slug}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older webviews
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-full border border-sage/40 bg-sage-mist/60 px-3 py-1 text-xs font-medium text-forest transition hover:bg-sage hover:text-white"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Tersalin
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          Salin Link
        </>
      )}
    </button>
  );
}
