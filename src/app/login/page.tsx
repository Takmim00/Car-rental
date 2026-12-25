"use client";

import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import AuthLayoutShell, { GoogleIcon } from "@/components/auth/AuthLayoutShell";
import { carolaToast } from "@/components/ui";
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
      mode="login"
      redirectQuery={rawRedirect ? redirectTo : ""}
      imageSrc="/images/studio/gt-coupe-hero.jpg"
      imageAlt="Carola private garage grand tourer"
      quote="Picked up spotless at the airport lounge in under ten minutes. Zero surprises at checkout."
      quoteAuthor="Tanvir Rahman"
      quoteMeta="Aurelia GT Coupé · Gulshan"
    >
      <div>
        <h1 className="font-display text-4xl leading-tight text-ink">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-silver">
          Sign in to manage reservations, invoices, and saved vehicles.
        </p>
      </div>

      {/* Google-first Primary Social CTA */}
      <button
        type="button"
        onClick={() => void googleLoginHandler()}
        disabled={googleLoading || isLoading}
        className="mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-hairline bg-canvas text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember disabled:opacity-60"
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-ember-text" />
        ) : (
          <GoogleIcon />
        )}
        <span>Continue with Google</span>
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-hairline" />
        <span className="text-xs text-muted">or continue with email</span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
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
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@domain.com"
              className="h-11 w-full rounded-xl border border-hairline bg-inset pl-10 pr-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-ink"
            >
              Password
            </label>
            <Link
              href="/reset-password"
              className="text-xs font-medium text-ember-text hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <Lock
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="h-11 w-full rounded-xl border border-hairline bg-inset pl-10 pr-10 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:bg-surface focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 rounded-lg p-1 text-muted transition-colors hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || googleLoading}
          className="cta-shimmer group mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ember text-sm font-medium text-white transition-colors hover:bg-ember-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in…</span>
            </>
          ) : (
            <>
              <span>Sign In to Garage</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        By signing in, you agree to our{" "}
        <Link href="/terms" className="text-silver underline hover:text-ink">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-silver underline hover:text-ink">
          Privacy Policy
        </Link>
        .
      </p>
    </AuthLayoutShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <LoginContent />
    </Suspense>
  );
}
