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

## 3D Models & Decoders

| Asset | Path | Source / Attribution | Licence | Compression |
| --- | --- | --- | --- | --- |
| Realistic Grand Tourer (Primary Hero & 360° Viewer) | `public/models/ferrari.glb` & `public/models/ferrari_ao.png` | `mrdoob/three.js` (`examples/models/gltf/ferrari.glb`); original Ferrari 458 Italia 3D model by `vicent091036` (Sketchfab). Used as an illustrative technology study; no affiliation with or endorsement by Ferrari. | Creative Commons Attribution 4.0 (`CC-BY 4.0`) | Draco (`public/draco/`, 1.68 MB) |
| Legacy Concept Grand Tourer | `public/models/car-concept.glb` | Khronos Group `glTF-Sample-Assets` (`Models/CarConcept`); converted by Eric Chadwick / Darmstadt Graphics Group GmbH from CC0 base by Unity Fan | Creative Commons Attribution 4.0 (`CC-BY 4.0`) | Meshopt (`gltfpack -cc`, 11.78 MB → 4.54 MB) |

## UI Component Patterns Referenced

| Pattern | Source | Usage |
| --- | --- | --- |
| Spotlight radial light + edge ring | [21st.dev Spotlight](https://21st.dev/@kevingirelli/components/spotlight) | Adapted into `src/components/ui/SpotlightSurface.tsx` using Carola CSS tokens |
| Hairline framed top-lit Bento Grid | [21st.dev Bento Grid](https://21st.dev/@rama/components/fancy-bento-grid) | Adapted into `AtelierBentoSection` inside `src/components/home/HomeMotionShowcase.tsx` |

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
