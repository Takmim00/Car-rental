"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import AuthLayoutShell from "@/components/auth/AuthLayoutShell";
import { carolaToast } from "@/components/ui";
import { getFriendlyAuthError } from "@/lib/firebase-errors";
import { useAuth } from "@/providers/AuthProvider";

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
      carolaToast.success("Password reset link dispatched");
    } catch (err) {
      carolaToast.error(
        getFriendlyAuthError(err, "Could not send reset email.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayoutShell
      mode="reset"
      imageSrc="/images/studio/gt-cockpit-detail.jpg"
      imageAlt="Carola grand tourer cockpit"
      quote="Fast, calm, and disciplined — every touchpoint feels built for discerning drivers."
      quoteAuthor="Arif Chowdhury"
      quoteMeta="Executive Chauffeur Tier · Chattogram"
    >
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-silver transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Sign In</span>
      </Link>

      <h1 className="mt-5 font-display text-4xl leading-tight text-ink">
        Reset password
      </h1>
      <p className="mt-1.5 text-sm text-silver">
        Enter the email linked to your Carola account to receive a reset link.
      </p>

      {sent ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-status-success/40 bg-status-success/10 p-4 text-sm text-ink">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-status-success"
            aria-hidden="true"
          />
          <div>
            Reset link dispatched to{" "}
            <strong className="font-mono text-xs">{email}</strong>. Please check
            your inbox and spam folder.
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="reset-email"
              className="block text-xs font-medium text-ink"
            >
              Email address
            </label>
            <div className="relative flex items-center">
              <Mail
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="h-11 w-full rounded-xl border border-hairline bg-inset pl-10 pr-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cta-shimmer group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ember text-sm font-medium text-white transition-colors hover:bg-ember-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Sending link…</span>
              </>
            ) : (
              <>
                <span>Send Reset Email</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayoutShell>
  );
}
