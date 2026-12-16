"use client";

import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, Input, carolaToast } from "@/components/ui";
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
      const msg =
        err instanceof Error ? err.message : "Could not send reset email.";
      carolaToast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[1440px] items-center justify-center border-x border-hairline px-4 py-16">
      <div className="w-full max-w-md border border-hairline bg-surface p-7 sm:p-9">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>

        <h1 className="mt-5 font-display text-4xl text-ink">
          Reset Password
        </h1>
        <p className="mt-2 text-sm text-silver">
          Enter the email registered with your Carola account to receive a
          secure Firebase reset link.
        </p>

        {sent ? (
          <div className="mt-6 border border-hairline border-l-2 border-l-status-success bg-inset p-4 text-sm text-ink">
            Reset email sent to <strong className="font-mono">{email}</strong>.
            Check your inbox and spam folder.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Account Email"
              type="email"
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
      </div>
    </div>
  );
}
