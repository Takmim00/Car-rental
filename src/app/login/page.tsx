"use client";

import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import AuthLayoutShell, { GoogleIcon } from "@/components/auth/AuthLayoutShell";
import { Button, Input, carolaToast } from "@/components/ui";
import { getFriendlyAuthError } from "@/lib/firebase-errors";
import { useAuth } from "@/providers/AuthProvider";

function getSafeRedirect(raw: string | null): string {
  if (!raw) return "/";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/";
}

function LoginContent() {
  const { userLogin, handleGoogleLogin } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const rawRedirect = searchParams.get("redirect") || searchParams.get("from");
  const redirectTo = getSafeRedirect(rawRedirect);
  const signupHref = rawRedirect
    ? `/signup?redirect=${encodeURIComponent(redirectTo)}`
    : "/signup";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      await userLogin(email, password);
      carolaToast.success("Welcome back to Carola");
      router.push(redirectTo);
    } catch (err) {
      carolaToast.error(
        getFriendlyAuthError(err, "Invalid email or password.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    setGoogleLoading(true);
    try {
      await handleGoogleLogin();
      carolaToast.success("Signed in with Google");
      router.push(redirectTo);
    } catch (err) {
      carolaToast.error(
        getFriendlyAuthError(err, "Google sign-in failed. Please try again.")
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayoutShell
      imageSrc="/images/studio/gt-coupe-hero.jpg"
      imageAlt="Carola private garage grand tourer"
      eyebrow="Member Access"
      headline={
        <>
          Return to Your <em className="text-silver">Private Garage.</em>
        </>
      }
      subcopy="Manage upcoming reservations, download PDF invoices, verify driving licences privately, and track active trips in real time."
      showcaseSide="left"
    >
      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
        Sign In
      </div>
      <h1 className="mt-2 font-display text-4xl text-ink">Welcome Back</h1>
      <p className="mt-1.5 text-sm text-silver">
        Enter your account credentials to continue.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <Input
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@domain.com"
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          placeholder="Enter password"
          leftIcon={<Lock className="h-4 w-4" />}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="p-1 text-silver hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          }
        />

        <div className="flex items-center justify-end">
          <Link
            href="/reset-password"
            className="font-mono text-[11px] uppercase tracking-[0.1em] text-ember-text hover:text-ink"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Sign In
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-hairline" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Or continue with
        </span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      <Button
        variant="secondary"
        fullWidth
        size="lg"
        loading={googleLoading}
        leftIcon={<GoogleIcon />}
        onClick={() => void googleLoginHandler()}
      >
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-silver">
        New to Carola?{" "}
        <Link
          href={signupHref}
          className="font-medium text-ember-text hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayoutShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginContent />
    </Suspense>
  );
}
