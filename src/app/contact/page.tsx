import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";
import FaqAssistant from "@/components/support/FaqAssistant";

export const metadata: Metadata = {
  title: "Contact & Concierge Support | Carola",
  description:
    "Reach Carola Private Garage 24/7 via concierge form, WhatsApp dispatch, or our Dhaka and Chattogram hubs.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="grid grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-hairline bg-surface p-6 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            24/7 Concierge Desk
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[0.96] text-ink sm:text-6xl">
            Direct Line to the <em className="text-silver">Garage.</em>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-silver">
            Need flight-tracked tarmac pickup, multi-vehicle corporate billing,
            or help rescheduling a trip? Our dispatchers respond 24/7.
          </p>

          <div className="mt-8 space-y-5 border-t border-hairline pt-6 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-ember-text" aria-hidden="true" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Dispatch Hotline
                </div>
                <div className="mt-0.5 font-mono text-ink">+880 1700-000000</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-ember-text" aria-hidden="true" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Concierge Email
                </div>
                <div className="mt-0.5 font-mono text-ink">
                  concierge@carola.rentals
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-ember-text" aria-hidden="true" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Flagship Lounge
                </div>
                <div className="mt-0.5 text-silver">
                  Road 71, Gulshan 2, Dhaka 1212
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-hairline pt-6">
            <a
              href="https://wa.me/8801700000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-ember px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              <span>Message on WhatsApp</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href="/faq"
              className="inline-flex items-center border border-hairline bg-inset px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-border-strong"
            >
              Browse FAQ
            </Link>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-silver">
            Send a Message
          </div>
          <h2 className="mt-2 font-display text-3xl text-ink">
            Log a Support Inquiry
          </h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="border-t border-hairline px-6 py-10 sm:px-10">
        <FaqAssistant />
      </section>
    </div>
  );
}
