"use client";

import { addDays, startOfDay } from "date-fns";
import {
  ArrowRight,
  Bell,
  Calendar,
  Car as CarIcon,
  Check,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Badge,
  BrandLogo,
  Button,
  CarCard,
  CarCardSkeleton,
  CheckboxField,
  DataTable,
  DateRangePicker,
  Drawer,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  SelectField,
  TextareaField,
  ThemeToggle,
  carolaToast,
  type CarCardVehicle,
  type DateRangeValue,
  type TableColumn,
} from "@/components/ui";
import { formatCurrency } from "@/lib/format";

interface FleetLedgerRow {
  id: string;
  model: string;
  category: string;
  hub: string;
  rate: number;
  status: "Available" | "Booked" | "Maintenance";
}

const SAMPLE_VEHICLES: CarCardVehicle[] = [
  {
    _id: "sample-aurelia-gt",
    carModel: "Aurelia GT Coupé",
    category: "Grand Tourer",
    dailyRentalPrice: 240,
    availability: "Available",
    powerHp: 510,
    transmission: "8-Speed DCT",
    fuel: "Hybrid",
    seats: 4,
    ratingAvg: 4.94,
    description: "Sculpted aluminum grand tourer built for effortless long-distance composure.",
    images: ["/images/studio/gt-coupe-hero.jpg"],
    location: "Gulshan Hub",
    bookingCount: 12,
    dateAdded: "2026-11-01T10:00:00.000Z",
  },
  {
    _id: "sample-valkyr-s8",
    carModel: "Valkyr S8 Shooting Brake",
    category: "Executive SUV",
    dailyRentalPrice: 230,
    availability: "Available",
    powerHp: 460,
    transmission: "8-Speed Auto",
    fuel: "Twin-Turbo",
    seats: 5,
    ratingAvg: 4.96,
    description: "Acoustic cabin isolation with all-wheel poise and generous luggage room.",
    images: ["/images/studio/suv-monolith-hero.jpg"],
    location: "Banani Hub",
    bookingCount: 19,
    dateAdded: "2026-11-10T10:00:00.000Z",
  },
  {
    _id: "sample-meridian-salon",
    carModel: "Meridian Chauffeur Edition",
    category: "Chauffeur",
    dailyRentalPrice: 295,
    availability: "Unavailable",
    powerHp: 420,
    transmission: "Automatic",
    fuel: "Plug-in Hybrid",
    seats: 4,
    ratingAvg: 4.91,
    description: "Rear-lounge configuration paired with vetted airport tarmac chauffeur service.",
    images: ["/images/studio/gt-cockpit-detail.jpg"],
    location: "Airport Lounge",
    bookingCount: 8,
    dateAdded: "2026-11-18T10:00:00.000Z",
  },
];

const LEDGER_ROWS: FleetLedgerRow[] = [
  {
    id: "CRL-101",
    model: "Aurelia GT Coupé",
    category: "Grand Tourer",
    hub: "Gulshan",
    rate: 240,
    status: "Available",
  },
  {
    id: "CRL-104",
    model: "Valkyr S8 Shooting Brake",
    category: "Executive SUV",
    hub: "Banani",
    rate: 230,
    status: "Available",
  },
  {
    id: "CRL-109",
    model: "Meridian Chauffeur Edition",
    category: "Chauffeur",
    hub: "Airport",
    rate: 295,
    status: "Booked",
  },
  {
    id: "CRL-112",
    model: "Solstice E-GT",
    category: "Electric",
    hub: "Uttara",
    rate: 180,
    status: "Maintenance",
  },
];

const TOKEN_SWATCHES = [
  { name: "Canvas", token: "--bg-canvas", hex: "#0D0E10 / #F4F2EE" },
  { name: "Surface", token: "--bg-surface", hex: "#15171A / #FFFFFF" },
  { name: "Surface 2", token: "--bg-surface-2", hex: "#1B1E23 / #EAE7E0" },
  { name: "Hairline", token: "--border-hairline", hex: "#25282E / #D6D2C9" },
  { name: "Ink Primary", token: "--ink-primary", hex: "#F4F2EE / #111316" },
  { name: "Silver", token: "--ink-secondary", hex: "#A6ABB4 / #464B53" },
  { name: "Tail-light Ember", token: "--accent", hex: "#C8452D" },
];

export default function DesignSystemPage() {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    pickupDate: addDays(today, 2),
    returnDate: addDays(today, 5),
    pickupTime: "10:00",
    returnTime: "10:00",
  });

  const bookedIntervals = useMemo(
    () => [{ start: addDays(today, 9), end: addDays(today, 10) }],
    [today]
  );
  const maintenanceIntervals = useMemo(
    () => [{ start: addDays(today, 7), end: addDays(today, 7) }],
    [today]
  );

  const [savedIds, setSavedIds] = useState<string[]>(["sample-aurelia-gt"]);
  const [compareIds, setCompareIds] = useState<string[]>(["sample-valkyr-s8"]);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerSide, setDrawerSide] = useState<"right" | "bottom" | null>(null);
  const [showErrorField, setShowErrorField] = useState(true);
  const [showTableLoading, setShowTableLoading] = useState(false);

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const tableColumns: TableColumn<FleetLedgerRow>[] = [
    {
      key: "id",
      header: "Unit ID",
      sortable: true,
      sortValue: (r) => r.id,
      render: (r) => (
        <span className="font-mono text-xs text-silver">{r.id}</span>
      ),
    },
    {
      key: "model",
      header: "Vehicle",
      sortable: true,
      sortValue: (r) => r.model,
      render: (r) => <span className="font-medium text-ink">{r.model}</span>,
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      sortValue: (r) => r.category,
      render: (r) => <span className="text-silver">{r.category}</span>,
    },
    {
      key: "hub",
      header: "Hub",
      render: (r) => (
        <span className="font-mono text-xs text-silver">{r.hub}</span>
      ),
    },
    {
      key: "rate",
      header: "Daily Rate",
      align: "right",
      sortable: true,
      sortValue: (r) => r.rate,
      render: (r) => (
        <span className="font-mono font-medium tabular-nums text-ink">
          {formatCurrency(r.rate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      render: (r) => (
        <Badge
          variant={
            r.status === "Available"
              ? "available"
              : r.status === "Maintenance"
                ? "maintenance"
                : "unavailable"
          }
          dot
        >
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="carola-canvas min-h-screen border-t border-hairline">
      {/* Sub-header for Design System Inspection */}
      <div className="border-b border-hairline bg-surface">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-x border-hairline px-4 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo size="md" />
            <span className="hidden border-l border-hairline pl-4 font-mono text-[11px] uppercase tracking-[0.14em] text-silver sm:inline">
              Phase 1 · Atelier Nocturne Design System
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={() => setDrawerSide("right")}
            >
              Inspect Drawer
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] border-x border-hairline">
        {/* Hero Intro */}
        <section className="border-b border-hairline px-4 py-12 sm:px-8 sm:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            00 / Foundation &amp; Tokens
          </p>
          <div className="mt-3 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h1 className="font-display text-5xl leading-[0.95] tracking-[-0.02em] text-ink sm:text-7xl">
                Atelier Nocturne,{" "}
                <em className="text-silver">Built in Code.</em>
              </h1>
            </div>
            <div className="border-l border-hairline pl-5 lg:col-span-4">
              <p className="text-sm leading-relaxed text-silver">
                Private luxury garage tokens, Instrument Serif + Geist
                typography, WCAG AA verified contrast across Dark and Light
                polarity, and reusable interactive primitives.
              </p>
            </div>
          </div>

          {/* Swatches */}
          <div className="mt-10 grid grid-cols-2 border-l border-t border-hairline sm:grid-cols-4 lg:grid-cols-7">
            {TOKEN_SWATCHES.map((sw) => (
              <div
                key={sw.name}
                className="border-b border-r border-hairline bg-surface p-4"
              >
                <div
                  className="h-10 w-full border border-hairline"
                  style={{ backgroundColor: `var(${sw.token})` }}
                />
                <div className="mt-3 font-mono text-[11px] font-medium text-ink">
                  {sw.name}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-muted">
                  {sw.hex}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography & Actions */}
        <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-12">
          <div className="border-b border-hairline px-4 py-10 sm:px-8 lg:col-span-6 lg:border-b-0 lg:border-r">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              01 / Typography Scale
            </p>
            <h2 className="mt-2 font-display text-4xl text-ink">
              Editorial &amp; Telemetry Pairing
            </h2>

            <div className="mt-6 space-y-5 border-t border-hairline pt-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Display · Instrument Serif (400 / Italic)
                </div>
                <p className="mt-1 font-display text-4xl text-ink sm:text-5xl">
                  Private Grand Touring, <em>Ready Tonight.</em>
                </p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Body · Geist Sans
                </div>
                <p className="mt-1 text-sm leading-relaxed text-silver">
                  Transparent all-inclusive daily pricing, real-time calendar
                  conflict locks, and instant Stripe or Cash on Pickup
                  confirmation.
                </p>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Telemetry · Geist Mono (Tabular Numbers)
                </div>
                <p className="mt-1 font-mono text-sm tabular-nums text-ink">
                  510 HP · 3.4S 0–60 · $240.00/DAY · DEC 18–21
                </p>
              </div>
            </div>
          </div>

          <div className="px-4 py-10 sm:px-8 lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              02 / Buttons &amp; Badges
            </p>
            <h2 className="mt-2 font-display text-4xl text-ink">
              Controls &amp; Status
            </h2>

            <div className="mt-6 space-y-6 border-t border-hairline pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Reserve Vehicle
                </Button>
                <Button variant="secondary">Secondary Action</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" size="sm">
                  Cancel Booking
                </Button>
                <Button variant="primary" size="sm" loading>
                  Processing
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-hairline pt-5">
                <Badge variant="available" dot>
                  Available
                </Badge>
                <Badge variant="unavailable" dot>
                  Booked
                </Badge>
                <Badge variant="maintenance" dot>
                  Maintenance
                </Badge>
                <Badge variant="ember">Nocturne10 -10%</Badge>
                <Badge variant="neutral">AWD · 8-Speed</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Form Controls & DateRangePicker */}
        <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-12">
          <div className="border-b border-hairline px-4 py-10 sm:px-8 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
                  03 / Form Primitives
                </p>
                <h2 className="mt-2 font-display text-4xl text-ink">
                  Accessible Inputs
                </h2>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowErrorField((v) => !v)}
              >
                {showErrorField ? "Clear Error" : "Demo Error"}
              </Button>
            </div>

            <div className="mt-6 space-y-4">
              <Input
                label="Search Fleet"
                placeholder="Model, brand, or hub..."
                leftIcon={<Search className="h-4 w-4" />}
                hint="Supports instant model and location filtering."
              />
              <SelectField
                label="Pickup Hub"
                defaultValue="gulshan"
                options={[
                  { label: "Gulshan Private Lounge", value: "gulshan" },
                  { label: "Banani Showroom", value: "banani" },
                  { label: "Hazrat Shahjalal Airport", value: "airport" },
                ]}
              />
              <Input
                label="Promo Code"
                defaultValue="EXPIRED50"
                leftIcon={<MapPin className="h-4 w-4" />}
                error={
                  showErrorField
                    ? "Promo code EXPIRED50 is no longer active."
                    : undefined
                }
              />
              <TextareaField
                label="Delivery Notes"
                rows={3}
                placeholder="Flight number or doorstep delivery instructions..."
              />
              <CheckboxField
                defaultChecked
                label="Include Zero-Deductible Collision Waiver (+$35/day)"
                description="Covers tyres, windscreen, and zero excess liability."
              />
            </div>
          </div>

          <div className="px-4 py-10 sm:px-8 lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              04 / Date &amp; Time Range Picker
            </p>
            <h2 className="mt-2 font-display text-4xl text-ink">
              Overlap-Guarded Calendar
            </h2>
            <p className="mt-1.5 text-sm text-silver">
              Try selecting across the grey booked days or amber maintenance day
              to see server-aligned conflict prevention.
            </p>

            <div className="mt-6">
              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
                bookedIntervals={bookedIntervals}
                maintenanceIntervals={maintenanceIntervals}
              />
            </div>
          </div>
        </section>

        {/* Editorial CarCard Variants */}
        <section className="border-b border-hairline px-4 py-12 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            05 / Editorial Vehicle Cards
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl text-ink">
              Flagship, Stacked Row &amp; Catalog
            </h2>
            <div className="font-mono text-[11px] text-silver">
              Saved: {savedIds.length} · Comparing: {compareIds.length}
            </div>
          </div>

          {/* Asymmetric Flagship + Rows */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <CarCard
                car={SAMPLE_VEHICLES[0]}
                variant="flagship"
                isSaved={savedIds.includes(SAMPLE_VEHICLES[0]._id)}
                isCompared={compareIds.includes(SAMPLE_VEHICLES[0]._id)}
                onToggleSave={(id) => setSavedIds((s) => toggleId(s, id))}
                onToggleCompare={(id) =>
                  setCompareIds((c) => toggleId(c, id))
                }
              />
            </div>
            <div className="flex flex-col border-x border-t border-hairline lg:col-span-5">
              {SAMPLE_VEHICLES.slice(1).map((car) => (
                <CarCard
                  key={car._id}
                  car={car}
                  variant="row"
                  isSaved={savedIds.includes(car._id)}
                  isCompared={compareIds.includes(car._id)}
                  onToggleSave={(id) => setSavedIds((s) => toggleId(s, id))}
                  onToggleCompare={(id) =>
                    setCompareIds((c) => toggleId(c, id))
                  }
                />
              ))}
              <div className="flex flex-1 items-center justify-between border-b border-hairline bg-inset px-5 py-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                  Catalog Grid Variant Below
                </span>
                <CarIcon className="h-4 w-4 text-ember-text" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Catalog Cards + Skeleton */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_VEHICLES.slice(0, 2).map((car) => (
              <CarCard
                key={`cat-${car._id}`}
                car={car}
                variant="catalog"
                isSaved={savedIds.includes(car._id)}
                isCompared={compareIds.includes(car._id)}
                onToggleSave={(id) => setSavedIds((s) => toggleId(s, id))}
                onToggleCompare={(id) =>
                  setCompareIds((c) => toggleId(c, id))
                }
              />
            ))}
            <CarCardSkeleton />
          </div>
        </section>

        {/* Overlays & Notifications */}
        <section className="border-b border-hairline px-4 py-12 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            06 / Modal, Drawer &amp; Toast Triggers
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink">
            Overlays &amp; Live Feedback
          </h2>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="primary"
              leftIcon={<Calendar className="h-3.5 w-3.5" />}
              onClick={() => setModalOpen(true)}
            >
              Open Modal
            </Button>
            <Button
              variant="secondary"
              leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
              onClick={() => setDrawerSide("right")}
            >
              Open Right Drawer
            </Button>
            <Button
              variant="outline"
              onClick={() => setDrawerSide("bottom")}
            >
              Open Mobile Bottom Sheet
            </Button>
            <Button
              variant="outline"
              leftIcon={<Check className="h-3.5 w-3.5" />}
              onClick={() =>
                carolaToast.success("Booking dates locked for Dec 18–21", {
                  description: "Server verified price: $720.00",
                })
              }
            >
              Success Toast
            </Button>
            <Button
              variant="outline"
              leftIcon={<Bell className="h-3.5 w-3.5" />}
              onClick={() =>
                carolaToast.info("Chauffeur assigned to your trip", {
                  description: "Live map tracking activates at pickup.",
                })
              }
            >
              Info Toast
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                carolaToast.error("Those dates overlap an existing trip")
              }
            >
              Error Toast
            </Button>
          </div>
        </section>

        {/* Table, EmptyState & ErrorState */}
        <section className="px-4 py-12 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
                07 / Data Table, Empty &amp; Error States
              </p>
              <h2 className="mt-2 font-display text-4xl text-ink">
                Operational Ledger
              </h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTableLoading((v) => !v)}
            >
              {showTableLoading ? "Show Loaded Table" : "Preview Table Skeleton"}
            </Button>
          </div>

          <div className="mt-6">
            <DataTable
              caption="Sample Carola Fleet Ledger"
              columns={tableColumns}
              data={LEDGER_ROWS}
              rowKey={(r) => r.id}
              loading={showTableLoading}
              defaultSort={{ key: "rate", direction: "desc" }}
            />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <EmptyState
              eyebrow="Saved Garage"
              title="No Vehicles Saved Yet"
              description="Tap the heart icon on any vehicle in our fleet to shortlist it here or compare specifications side by side."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Browse Available Fleet
                </Button>
              }
            />
            <ErrorState
              title="Availability Check Timed Out"
              code="ERR_AVAILABILITY_504"
              description="We could not verify live dates with the reservation server. Your card has not been charged."
              onRetry={() =>
                carolaToast.info("Re-checking live availability...")
              }
            />
          </div>
        </section>
      </div>

      {/* Modal Demo */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reschedule Reservation"
        description="Free reschedule applies up to 24 hours prior to scheduled pickup."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Keep Current Dates
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false);
                carolaToast.success("Reservation dates updated");
              }}
            >
              Confirm New Dates
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Pickup Hub" defaultValue="Gulshan Private Lounge" />
          <div className="border border-hairline bg-inset p-4 font-mono text-xs text-silver">
            SERVER PRICE DIFFERENCE: +$0.00 (SAME 3-DAY TIER)
          </div>
        </div>
      </Modal>

      {/* Drawer Demo */}
      <Drawer
        open={drawerSide !== null}
        onClose={() => setDrawerSide(null)}
        side={drawerSide ?? "right"}
        subtitle="Filter & Sort"
        title="Refine Fleet Search"
        footer={
          <Button
            fullWidth
            onClick={() => {
              setDrawerSide(null);
              carolaToast.info("Applied 3 fleet filters");
            }}
          >
            Apply Filters (14 Vehicles)
          </Button>
        }
      >
        <div className="space-y-5">
          <SelectField
            label="Body Category"
            defaultValue="all"
            options={[
              { label: "All Categories", value: "all" },
              { label: "Grand Tourer", value: "gt" },
              { label: "Executive SUV", value: "suv" },
              { label: "Electric", value: "ev" },
            ]}
          />
          <SelectField
            label="Transmission"
            defaultValue="auto"
            options={[
              { label: "Automatic / DCT", value: "auto" },
              { label: "Manual", value: "manual" },
            ]}
          />
          <CheckboxField
            defaultChecked
            label="Show only vehicles with live instant booking"
          />
        </div>
      </Drawer>
    </div>
  );
}
