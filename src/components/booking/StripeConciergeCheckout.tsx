"use client";

import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementsOptions } from "@stripe/stripe-js";
import axios, { type AxiosError } from "axios";
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button, carolaToast } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { useTheme } from "@/providers/ThemeProvider";

const publishableKey =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export interface StripeConciergeCheckoutProps {
  bookingId: string;
  bookingCode: string;
  carModel: string;
  driverName: string;
  dateLabel: string;
  amountUsd: number;
  clientSecret: string;
  paymentIntentId: string;
  onSuccess: (paymentIntentId: string) => void;
}

function InnerPaymentForm({
  bookingId,
  bookingCode,
  carModel,
  driverName,
  dateLabel,
  amountUsd,
  paymentIntentId,
  onSuccess,
}: Omit<StripeConciergeCheckoutProps, "clientSecret">) {
  const stripe = useStripe();
  const elements = useElements();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [submitting, setSubmitting] = useState(false);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [paid, setPaid] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConfirmPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const origin = window.location.origin;
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${origin}/booking/${bookingId}/confirmation?payment_intent=${encodeURIComponent(paymentIntentId)}`,
        },
        redirect: "if_required",
      });

      if (result.error) {
        setErrorMsg(
          result.error.message || "Payment could not be authorized. Please retry."
        );
        return;
      }

      const confirmedId = result.paymentIntent?.id || paymentIntentId;
      if (
        result.paymentIntent?.status === "succeeded" ||
        result.paymentIntent?.status === "processing"
      ) {
        await axios.get("/api/payments/verify", {
          params: { bookingId, payment_intent: confirmedId },
        });
        setPaid(true);
        carolaToast.success(`Payment verified for ${bookingCode}`);
        onSuccess(confirmedId);
      } else {
        setErrorMsg(
          `Payment status: ${result.paymentIntent?.status || "pending"}. Please try another method.`
        );
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setErrorMsg(
        axiosErr.response?.data?.message ||
          "Could not verify payment with the server."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleHostedFallback = async () => {
    setFallbackLoading(true);
    try {
      const { data } = await axios.post<{ url: string }>(
        "/api/payments/create-session",
        { bookingId }
      );
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Hosted checkout unavailable."
      );
    } finally {
      setFallbackLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Unique Carola Digital Concierge Pass Card */}
      <div
        className={`relative overflow-hidden border p-5 transition-colors sm:p-6 ${
          isLight
            ? "border-[#CFC6B8] bg-gradient-to-br from-[#FFFFFF] via-[#F7F4EE] to-[#ECE7DC] text-[#121418] shadow-[0_18px_45px_-28px_rgba(18,20,24,0.3)]"
            : "border-white/15 bg-gradient-to-br from-[#1B1E24] via-[#13151A] to-[#0B0C0F] text-[#F4F2EE] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-ember/15 blur-2xl"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Carola Digital Concierge Pass</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
              paid
                ? "border-status-success/40 bg-status-success/10 text-status-success"
                : isLight
                  ? "border-[#CFC6B8] bg-white/80 text-[#484F5C]"
                  : "border-white/15 bg-white/[0.04] text-[#C2C7D0]"
            }`}
          >
            {paid ? (
              <>
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                <span>Verified &amp; Paid</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>256-Bit Encrypted · Stripe Elements</span>
              </>
            )}
          </span>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-hairline pt-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {bookingCode} · {driverName}
            </div>
            <div className="mt-1 font-display text-2xl sm:text-3xl">
              {carModel}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-silver">
              {dateLabel}
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Total Due
            </div>
            <div className="font-mono text-2xl font-medium tabular-nums sm:text-3xl">
              {formatCurrency(amountUsd, { decimals: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Custom-Styled Inline Stripe PaymentElement */}
      <form
        onSubmit={handleConfirmPayment}
        className="space-y-5 border border-hairline bg-surface p-5 sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-hairline pb-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver">
            Secure Card / Wallet Settlement
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-status-success">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Test Mode Active
          </span>
        </div>

        <PaymentElement options={{ layout: "tabs" }} />

        {errorMsg && (
          <div
            role="alert"
            className="border border-status-danger/40 bg-status-danger/10 px-4 py-3 text-xs text-status-danger"
          >
            {errorMsg}
          </div>
        )}

        <div className="space-y-2.5 pt-2">
          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={submitting}
            disabled={!stripe || !elements || paid}
            leftIcon={
              paid ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )
            }
          >
            {paid
              ? "Payment Verified — Redirecting…"
              : `Authorize ${formatCurrency(amountUsd, { decimals: 2 })} Now`}
          </Button>

          <button
            type="button"
            onClick={() => void handleHostedFallback()}
            disabled={fallbackLoading || submitting || paid}
            className="flex w-full items-center justify-center gap-1.5 border border-hairline bg-inset px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-silver transition-colors hover:border-border-strong hover:text-ink disabled:opacity-50"
          >
            <span>
              {fallbackLoading
                ? "Opening Hosted Checkout…"
                : "Use Hosted Stripe Checkout Instead"}
            </span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Custom Carola-themed inline Stripe Elements payment experience.
 */
export default function StripeConciergeCheckout(
  props: StripeConciergeCheckoutProps
) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const options = useMemo<StripeElementsOptions>(
    () => ({
      clientSecret: props.clientSecret,
      appearance: {
        theme: isLight ? "stripe" : "night",
        variables: {
          colorPrimary: isLight ? "#b93820" : "#c8452d",
          colorBackground: isLight ? "#eeebe3" : "#090a0c",
          colorText: isLight ? "#121418" : "#f4f2ee",
          colorTextSecondary: isLight ? "#484f5c" : "#a6abb4",
          colorDanger: isLight ? "#bd2828" : "#e05252",
          fontFamily: "var(--font-sans), system-ui, sans-serif",
          borderRadius: "0px",
          spacingUnit: "4px",
        },
        rules: {
          ".Input": {
            border: isLight ? "1px solid #dfd9ce" : "1px solid #25282e",
            boxShadow: "none",
          },
          ".Input:focus": {
            border: isLight ? "1px solid #b93820" : "1px solid #c8452d",
            boxShadow: "none",
          },
          ".Tab": {
            border: isLight ? "1px solid #dfd9ce" : "1px solid #25282e",
            boxShadow: "none",
          },
          ".Tab--selected": {
            borderColor: isLight ? "#b93820" : "#c8452d",
            backgroundColor: isLight ? "#ffffff" : "#15171a",
          },
        },
      },
    }),
    [props.clientSecret, isLight]
  );

  if (!stripePromise) {
    return (
      <div className="border border-status-warning/40 bg-surface p-5 text-sm text-silver">
        <strong className="text-ink">
          Stripe publishable key missing.
        </strong>{" "}
        Add <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> to{" "}
        <code>.env.local</code> and restart the server.
      </div>
    );
  }

  return (
    <Elements key={theme} stripe={stripePromise} options={options}>
      <InnerPaymentForm
        bookingId={props.bookingId}
        bookingCode={props.bookingCode}
        carModel={props.carModel}
        driverName={props.driverName}
        dateLabel={props.dateLabel}
        amountUsd={props.amountUsd}
        paymentIntentId={props.paymentIntentId}
        onSuccess={props.onSuccess}
      />
    </Elements>
  );
}
