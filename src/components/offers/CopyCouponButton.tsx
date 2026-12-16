"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { carolaToast } from "@/components/ui";

export default function CopyCouponButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      carolaToast.success(`Code ${code} copied`, {
        description: "Apply it at Step 2 or Step 3 of booking.",
      });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      carolaToast.info(`Use code ${code} at checkout`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 border border-hairline bg-inset px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-ink transition-colors hover:border-ember"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-silver" aria-hidden="true" />
      )}
      <span>{copied ? "Copied" : `Copy ${code}`}</span>
    </button>
  );
}
