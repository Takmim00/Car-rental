import { ArrowRight, Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pickup Locations & Hubs | Carola",
  description:
    "Collect or request doorstep delivery from Carola hubs in Gulshan, Banani, Hazrat Shahjalal Airport, Uttara, and Chattogram.",
};

const HUBS = [
  {
    code: "HUB-01 · DAC",
    name: "Gulshan Private Lounge",
    city: "Dhaka",
    query: "Gulshan",
    address: "Road 71, Gulshan 2, Dhaka 1212",
    hours: "07:00 – 23:00 Daily",
    coords: "23.7925° N, 90.4078° E",
    deliveryFee: "Complimentary within Gulshan / Baridhara",
  },
  {
    code: "HUB-02 · DAC",
    name: "Banani Showroom",
    city: "Dhaka",
    query: "Banani",
    address: "Road 11, Block F, Banani, Dhaka 1213",
    hours: "08:00 – 22:00 Daily",
    coords: "23.7937° N, 90.4066° E",
    deliveryFee: "$15 doorstep delivery across Metro Dhaka",
  },
  {
    code: "HUB-03 · DAC",
    name: "Hazrat Shahjalal International Airport",
    city: "Dhaka",
    query: "Airport",
    address: "Terminal 1 & 2 Priority Arrival Lane, Kurmitola",
    hours: "24 Hours (Flight-Tracked)",
    coords: "23.8433° N, 90.3978° E",
    deliveryFee: "$25 tarmac meet & priority exit fee",
  },
  {
    code: "HUB-04 · DAC",
    name: "Uttara North Dispatch",
    city: "Dhaka",
    query: "Uttara",
    address: "Sector 7, Sonargaon Janapath, Uttara 1230",
    hours: "08:00 – 22:00 Daily",
    coords: "23.8759° N, 90.3795° E",
    deliveryFee: "Complimentary within Uttara Sectors 1–14",
  },
  {
    code: "HUB-05 · CGP",
    name: "Khulshi Port City Hub",
    city: "Chattogram",
    query: "Chittagong",
    address: "Zakir Hossain Road, South Khulshi, Chattogram",
    hours: "08:00 – 22:00 Daily",
    coords: "22.3569° N, 91.8123° E",
    deliveryFee: "$15 delivery to Agrabad & Patenga Airport",
  },
];

export default function LocationsPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="border-b border-hairline px-6 py-12 sm:px-10 sm:py-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Network Directory
        </p>
        <div className="mt-3 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <h1 className="font-display text-5xl leading-[0.96] text-ink sm:text-6xl lg:col-span-7">
            Five Hubs. <em className="text-silver">Doorstep Handover.</em>
          </h1>
          <p className="border-l border-hairline pl-5 text-sm leading-relaxed text-silver lg:col-span-5">
            Collect directly from our climate-controlled lounges or select
            flight-tracked airport and doorstep delivery during Step 1 of
            booking.
          </p>
        </div>
      </section>

      <section className="divide-y divide-hairline">
        {HUBS.map((hub) => (
          <article
            key={hub.code}
            className="grid grid-cols-1 items-center gap-6 px-6 py-8 transition-colors hover:bg-surface sm:px-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
                {hub.code} · {hub.city}
              </div>
              <h2 className="mt-1.5 font-display text-3xl text-ink">
                {hub.name}
              </h2>
              <p className="mt-2 flex items-start gap-2 text-sm text-silver">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <span>{hub.address}</span>
              </p>
            </div>

            <div className="space-y-1.5 font-mono text-xs text-silver lg:col-span-5">
              <div className="flex items-center gap-2 text-ink">
                <Clock className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span>{hub.hours}</span>
              </div>
              <div>COORDINATES: {hub.coords}</div>
              <div>DELIVERY: {hub.deliveryFee}</div>
            </div>

            <div className="flex lg:col-span-3 lg:justify-end">
              <Link
                href={`/fleet?location=${encodeURIComponent(hub.query)}`}
                className="inline-flex items-center gap-2 border border-hairline bg-surface px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-ember hover:bg-ember hover:text-white"
              >
                <span>View Hub Fleet</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
