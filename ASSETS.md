# Carola Assets & Licences

All bespoke visual, typographic, and icon assets used in the Carola redesign are documented below. No third-party trademarked automotive logos or copied website assets are used.

## Brand Marks & Vector Graphics

| Asset | Path | Source / Creation | Licence |
| --- | --- | --- | --- |
| Carola Architectural Mark | `public/brand/carola-mark.svg` | Custom SVG created for Carola (Atelier Nocturne) | Project-owned |
| Carola Horizontal Logo | `public/brand/carola-logo.svg` | Custom SVG created for Carola (Atelier Nocturne) | Project-owned |
| Empty-State Garage Vector | `src/components/ui/EmptyState.tsx` | Custom inline SVG created for Carola | Project-owned |

## Studio Automotive Photography

| Asset | Path | Subject | Source / Licence |
| --- | --- | --- | --- |
| Grand Tourer Hero | `public/images/studio/gt-coupe-hero.jpg` | Unbranded silver-graphite luxury grand tourer in nocturnal concrete garage | Generated for Carola via Nano Banana (`image-generator`), unbranded original design |
| Performance SUV Monolith | `public/images/studio/suv-monolith-hero.jpg` | Unbranded charcoal-slate shooting brake / SUV in nocturnal studio | Generated for Carola via Nano Banana (`image-generator`), unbranded original design |
| GT Cockpit Detail | `public/images/studio/gt-cockpit-detail.jpg` | Unbranded luxury GT stitched leather and brushed aluminum cockpit | Generated for Carola via Nano Banana (`image-generator`), unbranded original design |

## 3D Models

| Asset | Path | Source / Attribution | Licence | Compression |
| --- | --- | --- | --- | --- |
| Concept Grand Tourer | `public/models/car-concept.glb` | Khronos Group `glTF-Sample-Assets` (`Models/CarConcept`); converted by Eric Chadwick / Darmstadt Graphics Group GmbH from CC0 base by Unity Fan (brand/logo nodes hidden at runtime) | Creative Commons Attribution 4.0 (`CC-BY 4.0`) | Meshopt (`gltfpack -cc`, 11.78 MB → 4.54 MB) |

## Typography (`next/font/google`)

| Typeface | Role | Source | Licence |
| --- | --- | --- | --- |
| `Instrument Serif` | Display & Editorial Headlines | Google Fonts via `next/font/google` | SIL Open Font License 1.1 |
| `Geist` | UI & Body Copy | Google Fonts / Vercel via `next/font/google` | SIL Open Font License 1.1 |
| `Geist Mono` | Telemetry, Specs, Dates & Tabular Pricing | Google Fonts / Vercel via `next/font/google` | SIL Open Font License 1.1 |

## Icons

| Package | Usage | Licence |
| --- | --- | --- |
| `lucide-react` | Standard UI icons across components | ISC License |
