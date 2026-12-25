"use client";

import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import AuthLayoutShell from "@/components/auth/AuthLayoutShell";
import { Button, Input, carolaToast } from "@/components/ui";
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
      imageSrc="/images/studio/gt-cockpit-detail.jpg"
      imageAlt="Carola grand tourer cockpit"
      eyebrow="Account Recovery"
      headline={
        <>
          Regain Swift <em className="text-silver">Access.</em>
        </>
      }
      subcopy="Enter the email registered with your Carola account to receive an encrypted Firebase password reset link."
      showcaseSide="left"
    >
      <Link
        href="/login"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Sign In</span>
      </Link>

      <h1 className="mt-5 font-display text-4xl text-ink">Reset Password</h1>
      <p className="mt-2 text-sm text-silver">
        We will send a secure reset link straight to your inbox.
      </p>

      {sent ? (
        <div className="mt-6 flex items-start gap-3 border border-status-success/40 bg-status-success/10 p-4 text-sm text-ink">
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
          <Input
            label="Account Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            leftIcon={<Mail className="h-4 w-4" />}
          />
          <Button type="submit" fullWidth size="lg" loading={loading}>
            Send Reset Email
          </Button>
        </form>
      )}
    </AuthLayoutShell>
  );
}
