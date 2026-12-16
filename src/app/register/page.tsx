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
import { Suspense, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import Spinner from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

const PERKS = [
  "Priority access to new supercar arrivals",
  "Complimentary airport & hotel delivery",
  "Flexible booking modification & cancellation",
  "List and monetize your own luxury vehicles",
];

function RegisterContent() {
  const { setUser, createNewUser, handleGoogleLogin, updateUserProfile } =
    useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [passwordValue, setPasswordValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const redirectTo = searchParams.get("from") || "/";
  const hasMinLen = passwordValue.length >= 6;
  const hasMixedCase = /(?=.*[a-z])(?=.*[A-Z])/.test(passwordValue);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") || "");
    const photo = String(formData.get("photo") || "");
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    if (password.length < 6) {
      toast.error("Password must contain at least 6 characters");
      return;
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])/.test(password)) {
      toast.error(
        "Password must contain at least one lowercase and one uppercase letter."
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await createNewUser(email, password);
      await updateUserProfile(name, photo);
      setUser({
        uid: result.user.uid,
        email: result.user.email,
        displayName: name,
        photoURL: photo || null,
      });
      toast.success("Welcome to Carola!");
      router.push("/");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An error occurred during registration";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    try {
      await handleGoogleLogin();
      toast.success("Signed in with Google.");
      router.push(redirectTo);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Google sign-in failed";
      toast.error(message);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center pb-16 pt-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-[140px]"
      />

      <div className="container-lux relative grid items-center gap-10 lg:grid-cols-12">
        {/* Left: Registration Glass Card */}
        <div className="order-2 lg:order-1 lg:col-span-6 lg:pr-8">
          <div className="glass mx-auto w-full max-w-md rounded-3xl p-8 sm:p-10">
            <span className="eyebrow">Join Carola</span>
            <h1 className="heading-md mt-4">Create account</h1>
            <p className="mt-2 text-sm text-mist">
              Unlock curated vehicles and private concierge support.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="name" className="label-lux">
                  Full name
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-400"
                  />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    className="input-lux !pl-11"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="photo" className="label-lux">
                  Photo URL (optional)
                </label>
                <div className="relative">
                  <ImageIcon
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-400"
                  />
                  <input
                    id="photo"
                    name="photo"
                    type="url"
                    placeholder="https://…"
                    className="input-lux !pl-11"
                  />
                </div>
              </div>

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
                    value={passwordValue}
                    onChange={(e) => setPasswordValue(e.target.value)}
                    placeholder="Create a strong password"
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

                <div className="mt-2.5 flex flex-wrap gap-3 text-[11px]">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1",
                      hasMinLen ? "text-emerald-300" : "text-mist"
                    )}
                  >
                    <Check size={12} /> 6+ characters
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1",
                      hasMixedCase ? "text-emerald-300" : "text-mist"
                    )}
                  >
                    <Check size={12} /> Upper &amp; lowercase
                  </span>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-mist">
                <input
                  id="terms"
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/5 accent-gold-500"
                />
                <span>
                  I agree to the Carola{" "}
                  <span className="text-gold-300">Terms of Service</span> and{" "}
                  <span className="text-gold-300">Privacy Policy</span>.
                </span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-gold w-full !py-3.5"
              >
                {isLoading ? "Creating account…" : "Become a member"}
                {!isLoading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="relative my-6">
              <div className="divider-gold" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-ink-900 px-3 text-[10px] uppercase tracking-[0.25em] text-mist">
                Or register with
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

            <p className="mt-6 text-center text-sm text-mist">
              Already a member?{" "}
              <Link
                href="/login"
                className="font-medium text-gold-300 hover:text-gold-200"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Right: Membership Editorial Panel */}
        <div className="order-1 hidden lg:order-2 lg:col-span-6 lg:block">
          <div className="relative overflow-hidden rounded-3xl border border-white/10">
            <img
              src="/images/showroom-interior.jpg"
              alt="Carola membership"
              className="h-[620px] w-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-10">
              <span className="eyebrow">Carola Black</span>
              <h2 className="heading-md mt-4">
                Membership built for drivers who expect more.
              </h2>
              <ul className="mt-6 space-y-3">
                {PERKS.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-center gap-3 text-sm text-ivory/90"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500 text-ink-950">
                      <Check size={13} strokeWidth={3} />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<Spinner className="min-h-[60vh]" />}>
      <RegisterContent />
    </Suspense>
  );
}
