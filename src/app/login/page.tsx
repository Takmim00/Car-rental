"use client";

import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/providers/AuthProvider";

function LoginContent() {
  const { userLogin, handleGoogleLogin } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const redirectTo = searchParams.get("from") || "/";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      await userLogin(email, password);
      toast.success("Welcome back to Carola.");
      router.push(redirectTo);
    } catch {
      toast.error("Invalid credentials or account not found.");
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    try {
      await handleGoogleLogin();
      toast.success("Signed in with Google.");
      router.push(redirectTo);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google sign-in failed";
      toast.error(msg);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center pb-20 pt-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-[140px]"
      />

      <div className="container-lux relative grid items-center gap-10 lg:grid-cols-12">
        {/* Left Editorial Visual */}
        <div className="hidden lg:col-span-6 lg:block">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10">
            <img
              src="/assets/logIN.jpg"
              alt="Carola luxury fleet"
              className="h-[580px] w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-10">
              <span className="eyebrow">Carola Black</span>
              <h2 className="heading-md mt-4">
                Your private garage awaits.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
                Access curated supercars, instant reservations, and 24/7
                concierge delivery across all active cities.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 text-xs text-gold-300">
                <ShieldCheck size={15} /> Protected by HTTP-only session auth
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-in Glass Form */}
        <div className="lg:col-span-6 lg:pl-8">
          <div className="glass mx-auto w-full max-w-md rounded-[2rem] p-8 sm:p-10">
            <span className="eyebrow">Member access</span>
            <h1 className="heading-md mt-4">Sign in</h1>
            <p className="mt-2 text-sm text-mist">
              Enter your credentials to manage bookings and vehicles.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="label-lux">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-400"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="member@carola.com"
                    className="input-lux !pl-11"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="label-lux">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-400"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="input-lux !pl-11 !pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-mist hover:text-ivory"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-gold w-full !py-3.5"
              >
                {isLoading ? "Signing in…" : "Sign in"}
                {!isLoading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="relative my-7">
              <div className="divider-gold" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-ink-900 px-3 text-[10px] uppercase tracking-[0.25em] text-mist">
                Or continue with
              </span>
            </div>

            <button
              type="button"
              onClick={googleLoginHandler}
              className="btn-outline w-full !py-3.5"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <p className="mt-7 text-center text-sm text-mist">
              New to Carola?{" "}
              <Link
                href="/register"
                className="font-medium text-gold-300 hover:text-gold-200"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Spinner className="min-h-[60vh]" />}>
      <LoginContent />
    </Suspense>
  );
}
