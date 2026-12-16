import {
  ArrowRight,
  Briefcase,
  Check,
  Crown,
  PlaneLanding,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";

const SERVICES = [
  {
    icon: UserCheck,
    title: "Chauffeur Driven",
    tag: "Executive Standard",
    description:
      "Experienced, multilingual professional chauffeurs trained in discreet executive protocol and defensive driving.",
    inclusions: [
      "Uniformed private chauffeur",
      "Real-time route & traffic optimization",
      "In-cabin refreshments & Wi-Fi",
    ],
  },
  {
    icon: PlaneLanding,
    title: "VIP Airport Transfers",
    tag: "Meet & Greet",
    description:
      "Seamless tarmac-to-hotel arrivals with live flight tracking, luggage assistance, and zero waiting time.",
    inclusions: [
      "60 mins complimentary waiting",
      "Live flight arrival monitoring",
      "Terminal curbside or private bay pickup",
    ],
  },
  {
    icon: Briefcase,
    title: "Corporate Fleet Accounts",
    tag: "Enterprise Billing",
    description:
      "Dedicated account management, consolidated monthly invoicing, and priority dispatch for visiting leadership teams.",
    inclusions: [
      "Dedicated concierge representative",
      "Monthly consolidated billing",
      "Flexible multi-driver insurance",
    ],
  },
  {
    icon: Sparkles,
    title: "Events & Weddings",
    tag: "Bespoke Editions",
    description:
      "Curated flagships detailed to showroom perfection for weddings, galas, and high-profile red-carpet arrivals.",
    inclusions: [
      "Showroom detailing prior to arrival",
      "Custom floral or ribbon styling",
      "Coordinated multi-car convoys",
    ],
  },
];

const TIERS = [
  {
    name: "Essential",
    price: "Pay per trip",
    subtitle: "For occasional weekend escapes and business visits.",
    perks: [
      "Full access to the curated fleet",
      "Comprehensive insurance included",
      "Free cancellation prior to pickup",
      "24/7 digital roadside support",
    ],
    ctaLabel: "Browse Fleet",
    ctaHref: "/availableCar",
    highlighted: false,
  },
  {
    name: "Carola Gold",
    price: "$149 / mo",
    subtitle: "Designed for frequent drivers seeking priority upgrades.",
    perks: [
      "10% member savings on daily rates",
      "Complimentary doorstep delivery",
      "Priority class upgrades when available",
      "Dedicated concierge line",
    ],
    ctaLabel: "Join Carola Gold",
    ctaHref: "/register",
    highlighted: true,
  },
  {
    name: "Carola Black",
    price: "$399 / mo",
    subtitle: "Private-garage privilege for executives and collectors.",
    perks: [
      "20% member savings + zero deposit",
      "Guaranteed 2-hour citywide dispatch",
      "Complimentary chauffeur hours monthly",
      "Private track & driving club invites",
    ],
    ctaLabel: "Apply for Black",
    ctaHref: "/register",
    highlighted: false,
  },
];

export default function ServicesPage() {
  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="Concierge services"
        title={
          <>
            Mobility tailored <span className="text-gold-gradient">beyond</span>{" "}
            the drive.
          </>
        }
        description="From private airport meet-and-greets to full corporate fleet programs, every detail is handled by our 24/7 concierge team."
        actions={
          <Link href="/availableCar" className="btn-gold">
            Explore Fleet <ArrowRight size={15} />
          </Link>
        }
      />

      {/* Services Grid */}
      <section className="container-lux pt-14">
        <div className="grid gap-6 md:grid-cols-2">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="surface-card flex flex-col justify-between p-7 transition-colors hover:border-gold-400/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-400/35 bg-gold-400/10 text-gold-300">
                      <Icon size={20} />
                    </span>
                    <span className="badge-pill text-gold-300">
                      {service.tag}
                    </span>
                  </div>

                  <h2 className="mt-5 font-display text-2xl font-bold text-ivory">
                    {service.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-mist">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-5">
                    {service.inclusions.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-xs text-ivory/90"
                      >
                        <Check size={14} className="shrink-0 text-gold-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <Link
                    href="/availableCar"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 hover:text-gold-200"
                  >
                    Reserve with this service <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Membership Tiers */}
      <section className="container-lux pt-20">
        <div className="max-w-2xl">
          <span className="eyebrow">Membership</span>
          <h2 className="heading-lg mt-3">Choose your level of access</h2>
          <p className="mt-3 text-sm text-mist sm:text-base">
            Unlock lower daily rates, waived deposits, and guaranteed vehicle
            dispatch across every Carola lounge.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={cn(
                "surface-card relative flex flex-col p-7",
                tier.highlighted &&
                  "border-gold-400/50 bg-gradient-to-b from-gold-400/[0.08] to-ink-900"
              )}
            >
              {tier.highlighted && (
                <span className="absolute right-6 top-6 inline-flex items-center gap-1 rounded-lg bg-gold-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-950">
                  <Crown size={11} /> Most Popular
                </span>
              )}

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-400">
                {tier.name}
              </p>
              <p className="mt-3 font-display text-3xl font-bold text-ivory">
                {tier.price}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-mist">
                {tier.subtitle}
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-white/[0.07] pt-6">
                {tier.perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-start gap-2.5 text-sm text-ivory/90"
                  >
                    <Check
                      size={15}
                      className="mt-0.5 shrink-0 text-gold-400"
                    />
                    {perk}
                  </li>
                ))}
              </ul>

              <Link
                href={tier.ctaHref}
                className={cn(
                  "mt-8 w-full",
                  tier.highlighted ? "btn-gold" : "btn-outline"
                )}
              >
                {tier.ctaLabel}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
