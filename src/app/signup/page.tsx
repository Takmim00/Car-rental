"use client";

import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImageIcon,
  Loader2,
  Lock,
  Mail,
  Plus,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import AuthLayoutShell, { GoogleIcon } from "@/components/auth/AuthLayoutShell";
import { carolaToast } from "@/components/ui";
import { getFriendlyAuthError } from "@/lib/firebase-errors";
import { useAuth } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";

function getSafeRedirect(raw: string | null): string {
  if (!raw) return "/";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/";
}

function SignupContent() {
  const { createNewUser, handleGoogleLogin, updateUserProfile } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showPhotoField, setShowPhotoField] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const rawRedirect = searchParams.get("redirect") || searchParams.get("from");
  const redirectTo = getSafeRedirect(rawRedirect);

  const strength = useMemo(() => {
    const hasLength = passwordValue.length >= 6;
    const hasUpper = /[A-Z]/.test(passwordValue);
    const hasLower = /[a-z]/.test(passwordValue);
    const score = [hasLength, hasUpper, hasLower].filter(Boolean).length;
    return { hasLength, hasUpper, hasLower, score };
  }, [passwordValue]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const photo = String(formData.get("photo") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = passwordValue;

    if (!strength.hasLength || !strength.hasUpper || !strength.hasLower) {
      carolaToast.error(
        "Password needs 6+ characters with uppercase and lowercase letters."
      );
      return;
    }

    setIsLoading(true);
    try {
      await createNewUser(email, password);
      await updateUserProfile(name, photo);
      carolaToast.success("Account created — welcome to Carola");
      router.push(redirectTo);
    } catch (error) {
      carolaToast.error(
        getFriendlyAuthError(error, "Could not create account.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    setGoogleLoading(true);
    try {
      await handleGoogleLogin();
      carolaToast.success("Signed up with Google");
      router.push(redirectTo);
    } catch (error) {
      carolaToast.error(
        getFriendlyAuthError(error, "Google sign-in failed. Please try again.")
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayoutShell
      mode="signup"
      redirectQuery={rawRedirect ? redirectTo : ""}
      imageSrc="/images/studio/suv-monolith-hero.jpg"
      imageAlt="Carola executive SUV in studio"
      quote="Live availability calendar, encrypted licence vault, and instant PDF receipts in one place."
      quoteAuthor="Nadia Karim"
      quoteMeta="Valkyr S8 Shooting Brake · Banani"
    >
      <div>
        <h1 className="font-display text-4xl leading-tight text-ink">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-silver">
          Unlock instant booking locks, member offers, and live tracking.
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
        <span className="text-xs text-muted">or create with email</span>
        <div className="h-px flex-1 bg-hairline" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1.5">
          <label
            htmlFor="signup-name"
            className="block text-xs font-medium text-ink"
          >
            Full name
          </label>
          <div className="relative flex items-center">
            <User
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
              aria-hidden="true"
            />
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Your full name"
              className="h-11 w-full rounded-xl border border-hairline bg-inset pl-10 pr-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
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
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@domain.com"
              className="h-11 w-full rounded-xl border border-hairline bg-inset pl-10 pr-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="signup-password"
            className="block text-xs font-medium text-ink"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <Lock
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
              aria-hidden="true"
            />
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={passwordValue}
              onChange={(e) => setPasswordValue(e.target.value)}
              placeholder="Create a strong password"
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

          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            {[1, 2, 3].map((seg) => (
              <div
                key={seg}
                className={`h-1 rounded-full transition-colors ${
                  strength.score >= seg
                    ? strength.score === 3
                      ? "bg-status-success"
                      : strength.score === 2
                        ? "bg-status-warning"
                        : "bg-status-danger"
                    : "bg-hairline"
                }`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
            {[
              { ok: strength.hasLength, text: "6+ chars" },
              { ok: strength.hasUpper, text: "Uppercase" },
              { ok: strength.hasLower, text: "Lowercase" },
            ].map((req) => (
              <span
                key={req.text}
                className={`inline-flex items-center gap-1 transition-colors ${
                  req.ok ? "text-status-success" : "text-muted"
                }`}
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                {req.text}
              </span>
            ))}
          </div>
        </div>

        {/* Optional collapsed avatar URL keeps the default form airy */}
        {showPhotoField ? (
          <div className="space-y-1.5">
            <label
              htmlFor="signup-photo"
              className="block text-xs font-medium text-ink"
            >
              Profile photo URL (optional)
            </label>
            <div className="relative flex items-center">
              <ImageIcon
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="signup-photo"
                name="photo"
                type="url"
                placeholder="https://..."
                className="h-11 w-full rounded-xl border border-hairline bg-inset pl-10 pr-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ember focus:bg-surface focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowPhotoField(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-silver transition-colors hover:text-ink"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add profile photo URL (optional)</span>
          </button>
        )}

        <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-silver">
          <input
            type="checkbox"
            required
            className={`mt-0.5 h-4 w-4 rounded accent-[var(--accent)] ${
              theme === "light" ? "[color-scheme:light]" : "[color-scheme:dark]"
            }`}
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="text-ink underline hover:text-ember-text">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-ink underline hover:text-ember-text">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={isLoading || googleLoading}
          className="cta-shimmer group mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ember text-sm font-medium text-white transition-colors hover:bg-ember-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating account…</span>
            </>
          ) : (
            <>
              <span>Create Member Account</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>
    </AuthLayoutShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <SignupContent />
    </Suspense>
  );
}
