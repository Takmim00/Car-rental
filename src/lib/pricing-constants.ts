export const CHAUFFEUR_DAILY_RATE_USD = 120;
export const TAX_RATE = 0.08;
export const DEFAULT_SECURITY_DEPOSIT_USD = 300;

export interface AddonCatalogItem {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  perDay: boolean;
}

export const ADDONS_CATALOG: AddonCatalogItem[] = [
  {
    id: "full_cover",
    name: "Zero-Deductible Protection",
    description: "Complete collision, tyre, glass, and theft excess waiver.",
    unitPrice: 35,
    perDay: true,
  },
  {
    id: "airport_meet",
    name: "VIP Tarmac & Airport Meet",
    description: "Dedicated flight-tracked handoff at arrival curb or FBO lounge.",
    unitPrice: 55,
    perDay: false,
  },
  {
    id: "child_seat",
    name: "Executive Child Safety Seat",
    description: "ISOFIX-certified rear or forward touring seat.",
    unitPrice: 15,
    perDay: true,
  },
  {
    id: "wifi_hotspot",
    name: "Unlimited 5G In-Cabin Wi-Fi",
    description: "Dedicated encrypted mobile router supporting up to 8 devices.",
    unitPrice: 12,
    perDay: true,
  },
];

export const HUB_LOCATIONS = [
  "Dhaka Flagship — Gulshan Avenue",
  "Hazrat Shahjalal Airport — VIP Concierge",
  "Chattogram Harbour Salon",
  "Sylhet Tea Estate Hub",
];
