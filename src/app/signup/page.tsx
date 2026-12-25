"use client";

import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImageIcon,
  Lock,
  Mail,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import AuthLayoutShell, { GoogleIcon } from "@/components/auth/AuthLayoutShell";
import {
  Button,
  CheckboxField,
  Input,
  carolaToast,
} from "@/components/ui";
import { getFriendlyAuthError } from "@/lib/firebase-errors";
import { useAuth } from "@/providers/AuthProvider";

function getSafeRedirect(raw: string | null): string {
  if (!raw) return "/";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/";
}

function SignupContent() {
  const { createNewUser, handleGoogleLogin, updateUserProfile } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const rawRedirect = searchParams.get("redirect") || searchParams.get("from");
  const redirectTo = getSafeRedirect(rawRedirect);
  const loginHref = rawRedirect
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login";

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
      imageSrc="/images/studio/suv-monolith-hero.jpg"
      imageAlt="Carola executive SUV in studio"
      eyebrow="Included Privileges"
      headline={
        <>
          Precision Mobility,{" "}
          <em className="text-silver">Zero Friction.</em>
        </>
      }
      subcopy="Create your client membership for live reservation locking, private driving licence verification, and automated PDF receipts."
      showcaseSide="right"
    >
      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
        Membership
      </div>
      <h1 className="mt-2 font-display text-4xl text-ink">Create Account</h1>
      <p className="mt-1.5 text-sm text-silver">
        Unlock instant bookings, saved vehicles, and private licence checks.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Input
          label="Full Name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Your full name"
          leftIcon={<User className="h-4 w-4" />}
        />

        <Input
          label="Photo URL (Optional)"
          name="photo"
          type="url"
          placeholder="https://..."
          leftIcon={<ImageIcon className="h-4 w-4" />}
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@domain.com"
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="space-y-2">
          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={passwordValue}
            onChange={(e) => setPasswordValue(e.target.value)}
            placeholder="6+ chars, upper & lowercase"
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

          {/* Live Password Strength Meter */}
          <div className="space-y-1.5">
            <div className="grid grid-cols-3 gap-1.5">
              {[1, 2, 3].map((seg) => (
                <div
                  key={seg}
                  className={`h-1 transition-colors ${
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
            <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-muted">
              {[
                { ok: strength.hasLength, text: "6+ chars" },
                { ok: strength.hasUpper, text: "Uppercase" },
                { ok: strength.hasLower, text: "Lowercase" },
              ].map((req) => (
                <span
                  key={req.text}
                  className={`inline-flex items-center gap-1 ${
                    req.ok ? "text-status-success" : "text-muted"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {req.text}
                </span>
              ))}
            </div>
          </div>
        </div>

        <CheckboxField
          required
          label={
            <span>
              I agree to the{" "}
              <Link href="/terms" className="text-ember-text hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-ember-text hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          }
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Create Account
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-hairline" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Or register with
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
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-ember-text hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayoutShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SignupContent />
    </Suspense>
  );
}
