# Catalog Audit & Discrepancy Log

- **Origin Baseline Commit:** `97a5511` (tag `legacy-static-baseline`)
- **Snapshot Commit:** `92cbf89` (tag `legacy-static-snapshot`, branch `preserve/legacy-static`)
- **Verified Brands:** 21
- **Verified Vehicles:** 51 (Tata JSON + HTML cross-check: 7 models)

## Verified vs. Illustrative Field Conventions

| Provenance | Meaning | Handling Rule |
| --- | --- | --- |
| `legacy-verified` | Directly migrated from `legacy-static/` (`tata.json`, `tata-motors-ev.html`, `brands-data.js`). | Never silently renamed, merged, or dropped. |
| `externally-verified` | Verified later from official OEM specs or authorized model attribution. | Must include `verificationNotes` with source/date. |
| `illustrative` | Experiential demo placeholders (rarity, example year/mileage/price). | Always flagged `isIllustrative: true` alongside verbatim disclaimer `"Price, year and mileage are examples."`. |

## Recorded Discrepancies

### `maruti-suzuki-e-vitara-image-filename-spelling` (info)
- **Brand:** `maruti-suzuki`
- **Finding:** Legacy image file uses spelling "assets/images/maruti-suzuki-e-itra.jpg" for Maruti Suzuki e Vitara.
- **Resolution:** Preserved exact existing filename reference so asset links remain valid.

### `toyota-urban-cruiser-ev-legacy-image-note` (info)
- **Brand:** `toyota-india`
- **Finding:** Legacy Toyota entry references "assets/images/toyota-innova-hycross.jpg" as preview image for Urban Cruiser EV / Ebella.
- **Resolution:** Preserved verbatim from legacy source; note for future verified EV image update.

### `mercedes-benz-model-count-mismatch` (audit-flagged)
- **Brand:** `mercedes-benz`
- **Finding:** Mercedes-Benz India quickFacts states "5 EQ body styles in India", whereas the verified legacy model registry contains 4 model objects (Mercedes-Benz EQS Sedan, Mercedes-Benz EQA, Mercedes-Benz EQB, Mercedes-Benz EQE SUV).
- **Resolution:** Preserved all verified model objects without fabricating a missing vehicle. Flagged for manual editorial review.

## Complete Brand & Model Inventory

| # | Brand | Slug | Models | Verified Vehicle Names |
| --- | --- | --- | --- | --- |
| 1 | Tata Motors | `tata-motors` | 7 | Tiago.ev, Tigor.ev, Punch.ev, Nexon.ev, Curvv.ev (Series X), Harrier.ev, Sierra.ev |
| 2 | Mahindra Auto | `mahindra` | 3 | XEV 9e, BE 6, XUV400 EV |
| 3 | Maruti Suzuki | `maruti-suzuki` | 1 | e Vitara |
| 4 | Toyota India | `toyota-india` | 1 | Urban Cruiser EV (Ebella) |
| 5 | Hyundai India | `hyundai-india` | 2 | Ioniq 5, Creta Electric |
| 6 | JSW MG Motor India | `mg-motor` | 4 | MG Windsor EV, MG ZS EV, MG Comet EV, MG Cyberster |
| 7 | BYD India | `byd-india` | 4 | BYD Seal, BYD Atto 3, BYD eMAX 7, BYD Sealion 7 |
| 8 | Kia India | `kia-india` | 3 | Kia EV6, Kia EV9, Kia Syros EV |
| 9 | Citroën India | `citroen-india` | 1 | Citroën ëC3 |
| 10 | VinFast India | `vinfast-india` | 2 | VinFast VF 7, VinFast VF 6 |
| 11 | Tesla India | `tesla-india` | 1 | Tesla Model Y |
| 12 | BMW India | `bmw-india` | 5 | BMW iX1 (LWB), BMW i4, BMW i5 (LWB), BMW i7, BMW iX |
| 13 | Mercedes-Benz India | `mercedes-benz` | 4 | Mercedes-Benz EQS Sedan, Mercedes-Benz EQA, Mercedes-Benz EQB, Mercedes-Benz EQE SUV |
| 14 | Audi India | `audi-india` | 2 | Audi Q8 e-tron & Sportback, Audi e-tron GT |
| 15 | Volvo Car India | `volvo-india` | 3 | Volvo EX40, Volvo EC40, Volvo EX30 |
| 16 | Porsche India | `porsche-india` | 2 | Porsche Taycan, Porsche Macan EV |
| 17 | MINI India | `mini-india` | 1 | MINI Countryman Electric |
| 18 | Jaguar India | `jaguar-india` | 1 | Jaguar I-PACE |
| 19 | Rolls-Royce | `rolls-royce` | 1 | Rolls-Royce Spectre |
| 20 | Lotus Cars | `lotus-cars` | 2 | Lotus Eletre, Lotus Emeya |
| 21 | Vayve Mobility | `vayve-mobility` | 1 | Vayve Eva |
