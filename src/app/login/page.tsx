"use client";

import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { BrandLogo, Button, Input, carolaToast } from "@/components/ui";
import { useAuth } from "@/providers/AuthProvider";

function LoginContent() {
  const { userLogin, handleGoogleLogin } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const redirectTo = searchParams.get("from") || "/";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      await userLogin(email, password);
      carolaToast.success("Welcome back to Carola");
      router.push(redirectTo);
    } catch {
      carolaToast.error("Invalid email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    try {
      await handleGoogleLogin();
      carolaToast.success("Signed in with Google");
      router.push(redirectTo);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google sign-in failed";
      carolaToast.error(msg);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-[1440px] grid-cols-1 border-x border-hairline lg:grid-cols-12">
      {/* Left Studio Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-hairline bg-[#0D0E10] p-10 text-[#F4F2EE] lg:col-span-6 lg:flex">
        <img
          src="/images/studio/gt-coupe-hero.jpg"
          alt="Carola private garage coupe"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E10] via-[#0D0E10]/55 to-[#0D0E10]/70" />

        <div className="relative z-10">
          <BrandLogo size="lg" />
        </div>

        <div className="relative z-10 max-w-md">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E05A42]">
            Member Access
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[0.98]">
            Return to Your <em className="text-[#A6ABB4]">Private Garage.</em>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A6ABB4]">
            Manage upcoming reservations, download PDF invoices, verify driving
            licences privately, and track active trips.
          </p>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex items-center justify-center p-6 sm:p-12 lg:col-span-6">
        <div className="w-full max-w-md border border-hairline bg-surface p-7 sm:p-9">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
            Sign In
          </div>
          <h2 className="mt-2 font-display text-4xl text-ink">Welcome Back</h2>
          <p className="mt-1.5 text-sm text-silver">
            Enter your account credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              placeholder="you@domain.com"
              leftIcon={<Mail className="h-4 w-4" />}
            />

            <Input
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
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
            onClick={googleLoginHandler}
          >
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-silver">
            New to Carola?{" "}
            <Link
              href="/signup"
              className="font-medium text-ember-text hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginContent />
    </Suspense>
  );
}
