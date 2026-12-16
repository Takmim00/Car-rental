"use client";

import { ArrowRight, Eye, EyeOff, ImageIcon, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import {
  BrandLogo,
  Button,
  CheckboxField,
  Input,
  carolaToast,
} from "@/components/ui";
import { useAuth } from "@/providers/AuthProvider";

function SignupContent() {
  const { setUser, createNewUser, handleGoogleLogin, updateUserProfile } =
    useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const redirectTo = searchParams.get("from") || "/";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const photo = String(formData.get("photo") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (password.length < 6 || !/(?=.*[a-z])(?=.*[A-Z])/.test(password)) {
      carolaToast.error(
        "Password needs 6+ characters with uppercase and lowercase letters."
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
      carolaToast.success("Account created");
      router.push(redirectTo);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Could not create account";
      carolaToast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginHandler = async () => {
    try {
      await handleGoogleLogin();
      carolaToast.success("Signed up with Google");
      router.push(redirectTo);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Google sign-in failed";
      carolaToast.error(msg);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-[1440px] grid-cols-1 border-x border-hairline lg:grid-cols-12">
      <div className="flex items-center justify-center p-6 sm:p-12 lg:col-span-6">
        <div className="w-full max-w-md border border-hairline bg-surface p-7 sm:p-9">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
            Membership
          </div>
          <h1 className="mt-2 font-display text-4xl text-ink">
            Create Account
          </h1>
          <p className="mt-1.5 text-sm text-silver">
            Unlock instant bookings, saved vehicles, and private licence check.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Full Name"
              name="name"
              type="text"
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
              required
              placeholder="you@domain.com"
              leftIcon={<Mail className="h-4 w-4" />}
            />

            <Input
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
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

            <CheckboxField
              required
              label={
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="text-ember-text hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="text-ember-text hover:underline"
                  >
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
            onClick={googleLoginHandler}
          >
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-silver">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-ember-text hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden flex-col justify-between overflow-hidden border-l border-hairline bg-[#0D0E10] p-10 text-[#F4F2EE] lg:col-span-6 lg:flex">
        <img
          src="/images/studio/suv-monolith-hero.jpg"
          alt="Carola SUV in concrete garage"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E10] via-[#0D0E10]/55 to-[#0D0E10]/70" />

        <div className="relative z-10">
          <BrandLogo size="lg" />
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E05A42]">
            Included Privileges
          </p>
          <h2 className="font-display text-5xl leading-[0.98]">
            Precision Mobility,{" "}
            <em className="text-[#A6ABB4]">Zero Friction.</em>
          </h2>
          <ul className="space-y-2 text-sm text-[#A6ABB4]">
            <li>· Free cancellation &amp; rescheduling up to 24h prior</li>
            <li>· Private encrypted driving licence verification</li>
            <li>· Instant PDF rental receipts and trip tracking</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SignupContent />
    </Suspense>
  );
}
