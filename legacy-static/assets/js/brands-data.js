/**
 * Indian EV Manufacturers Data Registry
 * Drives reusable brand.html?brand=<slug> and brand-ev.html?brand=<slug> pages.
 * Works offline (file://) and on any static host without CORS issues.
 */
(function (global) {
  'use strict';

  var DISCLAIMER = 'Prices, ranges and specifications are indicative, claimed by the manufacturer, vary by city and model year, and may change without notice. This is an unofficial informational page.';
  var CHECKED = '2026-12-07';

  global.SiteBrandsData = {
    'mahindra': {
      slug: 'mahindra',
      brandKey: 'mahindra',
      defaultTheme: 'dark',
      name: 'Mahindra Auto',
      evBrand: 'Mahindra Electric SUVs',
      tagline: 'Born Electric • INGLO Architecture',
      wordmarkPlaceholder: 'MAHINDRA ELECTRIC (Wordmark Placeholder)',
      heroImage: 'assets/images/mahindra-xev-9e.jpg',
      heroCaption: 'Mahindra Electric SUVs — XEV 9e shown',
      officialUrl: 'https://www.mahindraauto.com/',
      evUrl: 'https://www.mahindraelectricsuv.com/',
      checkedDate: CHECKED,
      shortDescription: 'Mahindra & Mahindra builds passenger electric SUVs in India spanning the ground-up INGLO Electric Origin architecture (XEV 9e and BE 6) alongside the XUV400 compact electric SUV.',
      quickFacts: [
        { value: '3', count: 3, label: 'Electric SUV models listed' },
        { value: '34.5 – 79 kWh', label: 'Battery pack options' },
        { value: '375 – 656 km', label: 'Claimed range span (varies by test cycle)' },
        { value: '₹15.49L+', label: 'Entry ex-showroom starting price' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'xev-9e',
          name: 'XEV 9e',
          segment: 'Flagship Coupe SUV',
          image: 'assets/images/mahindra-xev-9e.jpg',
          imageAlt: 'Mahindra XEV 9e electric coupe SUV',
          startingPrice: '₹21.90 lakh – ₹31.25 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '59 / 79 kWh',
          batteryGroup: 'large',
          rangeSummary: '500+ km (up to ~656 km depending on cycle)',
          variants: [
            { name: '59 kWh Trims', battery: '59 kWh', range: 'TBA', price: 'From ₹21.90 lakh', notes: 'INGLO architecture' },
            { name: '79 kWh Pack Three / Editions', battery: '79 kWh', range: '500+ km (up to ~656 km)', price: 'Up to ₹31.25 lakh', notes: '0–100 km/h in ~6.8 s' }
          ],
          specs: [
            { label: 'Architecture', value: 'INGLO Electric Origin / MAIA' },
            { label: 'Battery Options', value: '59 kWh / 79 kWh' },
            { label: 'Claimed Range', value: '500+ km (up to ~656 km depending on testing cycle)' },
            { label: '0–100 km/h', value: '~6.8 s' },
            { label: 'Price Range', value: '₹21.90 lakh – ₹31.25 lakh ex-showroom' }
          ],
          colors: [
            { name: 'Desert Myst', tone: 'beige' },
            { name: 'Everest White', tone: 'white' },
            { name: 'Tango Red', tone: 'red' },
            { name: 'Deep Forest', tone: 'green' },
            { name: 'Nebula Blue', tone: 'blue' },
            { name: 'Ruby Velvet', tone: 'crimson' },
            { name: 'Stealth Black', tone: 'black' }
          ]
        },
        {
          id: 'be-6',
          name: 'BE 6',
          segment: 'Performance SUV',
          image: 'assets/images/mahindra-be6.jpg',
          imageAlt: 'Mahindra BE 6 electric SUV preview',
          startingPrice: '₹18.90 lakh – ₹26.90 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '59 / 79 kWh',
          batteryGroup: 'large',
          rangeSummary: '500+ km (79 kWh)',
          variants: [
            { name: 'Pack One (59 kWh)', battery: '59 kWh', range: 'TBA', price: 'From ₹18.90 lakh', notes: '~231 hp RWD' },
            { name: 'Pack Three (79 kWh)', battery: '79 kWh', range: '500+ km', price: 'Up to ₹26.90 lakh', notes: 'INGLO RWD' }
          ],
          specs: [
            { label: 'Battery Options', value: '59 kWh / 79 kWh' },
            { label: 'Claimed Range', value: '500+ km (79 kWh)' },
            { label: 'Power', value: '~231 hp (59 kWh RWD)' },
            { label: 'Price Range', value: '₹18.90 lakh – ₹26.90 lakh ex-showroom' }
          ],
          colorsMessage: 'Colors coming soon',
          colors: []
        },
        {
          id: 'xuv400',
          name: 'XUV400 EV',
          segment: 'Compact SUV',
          image: 'assets/images/mahindra-xuv400.jpg',
          imageAlt: 'Mahindra XUV400 EV preview',
          startingPrice: '₹15.49 lakh – ₹17.69 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '34.5 / 39.4 kWh',
          batteryGroup: 'mid',
          rangeSummary: '375 km (34.5 kWh) / 456 km (39.4 kWh)',
          variants: [
            { name: 'EC Pro / EL Pro (34.5 kWh)', battery: '34.5 kWh', range: '375 km', price: 'From ₹15.49 lakh', notes: 'Compact SUV' },
            { name: 'EL Pro Long Range (39.4 kWh)', battery: '39.4 kWh', range: '456 km', price: 'Up to ₹17.69 lakh', notes: 'Long Range' }
          ],
          specs: [
            { label: 'Battery Options', value: '34.5 kWh / 39.4 kWh' },
            { label: 'Claimed Range', value: '375 km / 456 km' },
            { label: 'Motor / Torque', value: '147.51 bhp / 310 Nm' },
            { label: '0–100 km/h', value: '~8.3 s' },
            { label: 'Charging', value: '50 kW DC (0–80% ~50 min); 7.2 kW AC (~6.5 hrs)' }
          ],
          colors: [
            { name: 'Everest White', tone: 'white' },
            { name: 'Galaxy Grey', tone: 'grey' },
            { name: 'Napoli Black', tone: 'black' },
            { name: 'Arctic Blue', tone: 'blue' },
            { name: 'Infinity Blue', tone: 'navy' },
            { name: 'Nebula Blue', tone: 'blue' }
          ]
        }
      ]
    },

    'maruti-suzuki': {
      slug: 'maruti-suzuki',
      brandKey: 'maruti-suzuki',
      defaultTheme: 'light',
      name: 'Maruti Suzuki',
      evBrand: 'Maruti Suzuki NEXA EV',
      tagline: 'Born Electric • Heartect-e',
      wordmarkPlaceholder: 'MARUTI SUZUKI / NEXA (Wordmark Placeholder)',
      heroImage: 'assets/images/maruti-suzuki-e-itra.jpg',
      heroCaption: 'Maruti Suzuki e Vitara shown',
      officialUrl: 'https://www.marutisuzuki.com/',
      evUrl: 'https://www.marutisuzuki.com/',
      checkedDate: CHECKED,
      shortDescription: 'Maruti Suzuki India enters the passenger electric vehicle market with the e Vitara compact electric SUV, featuring dual LFP battery choices and 5-star NCAP-tested safety.',
      quickFacts: [
        { value: '1', count: 1, label: 'All-electric passenger SUV (e Vitara)' },
        { value: '49 / 61 kWh', label: 'Battery pack options' },
        { value: '440 – 543 km', label: 'Estimated driving range' },
        { value: '₹16.19L – ₹20.21L', label: 'Ex-showroom price range' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'e-vitara',
          name: 'e Vitara',
          segment: 'Electric SUV',
          image: 'assets/images/maruti-suzuki-e-itra.jpg',
          imageAlt: 'Maruti Suzuki e Vitara electric SUV',
          startingPrice: '₹16.19 lakh – ₹20.21 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '49 / 61 kWh',
          batteryGroup: 'large',
          rangeSummary: '440 – 543 km (varies by battery pack)',
          variants: [
            { name: '49 kWh Variant', battery: '49 kWh', range: 'From 440 km', price: 'From ₹16.19 lakh', notes: 'Ex-showroom' },
            { name: '61 kWh Variant', battery: '61 kWh', range: 'Up to 543 km', price: 'Up to ₹20.21 lakh', notes: 'Up to 174 PS' }
          ],
          specs: [
            { label: 'Battery Options', value: '49 kWh / 61 kWh' },
            { label: 'Estimated Range', value: '440 km – 543 km' },
            { label: 'Power', value: 'Up to 174 PS (61 kWh)' },
            { label: 'Dimensions (L×W×H)', value: '4,275 × 1,800 × 1,640 mm' },
            { label: 'Safety', value: '5-star Bharat / Global NCAP framework' }
          ],
          colors: [
            { name: 'Nexa Blue', tone: 'navy' },
            { name: 'Grandeur Grey', tone: 'grey' },
            { name: 'Splendid Silver', tone: 'silver' },
            { name: 'Arctic White', tone: 'white' },
            { name: 'Bluish Black', tone: 'black' },
            { name: 'Land Breeze Green', tone: 'green' },
            { name: 'Opulent Red', tone: 'red' }
          ]
        }
      ]
    },

    'toyota-india': {
      slug: 'toyota-india',
      brandKey: 'toyota-india',
      defaultTheme: 'light',
      name: 'Toyota India',
      evBrand: 'Toyota Electrified',
      tagline: 'Multi-Pathway Electrification',
      wordmarkPlaceholder: 'TOYOTA INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/toyota-innova-hycross.jpg',
      heroCaption: 'Toyota India Electrified Lineup',
      officialUrl: 'https://www.toyotabharat.com/',
      evUrl: 'https://www.toyotabharat.com/',
      checkedDate: CHECKED,
      shortDescription: 'Toyota Kirloskar Motor pairs strong-hybrid MPVs (such as the Innova Hycross listed on the main directory) with its pure battery-electric Urban Cruiser EV (Ebella) offering in India.',
      quickFacts: [
        { value: '49 / 61 kWh', label: 'Urban Cruiser EV battery options' },
        { value: 'Up to 543 km', label: 'ARAI/MIDC certified range' },
        { value: '~45 min', label: 'DC fast charge (10–80%)' },
        { value: '₹23.60L – ₹25.00L', label: 'Indicative ex-showroom range' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'urban-cruiser-ev',
          name: 'Urban Cruiser EV (Ebella)',
          segment: 'Electric SUV',
          image: 'assets/images/toyota-innova-hycross.jpg',
          imageAlt: 'Toyota India electrified SUV showcase',
          startingPrice: '₹23.60 lakh – ₹25.00 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '49 / 61 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 543 km ARAI/MIDC',
          variants: [
            { name: '49 kWh Trim', battery: '49 kWh', range: 'TBA', price: 'TBA', notes: 'Platform EV trim' },
            { name: '61 kWh Trims', battery: '61 kWh', range: 'Up to 543 km ARAI/MIDC', price: '₹23.60–25.00 lakh', notes: 'DC 10–80% ~45 min' }
          ],
          specs: [
            { label: 'Battery Options', value: '49 kWh / 61 kWh' },
            { label: 'Claimed Range', value: 'Up to 543 km ARAI/MIDC' },
            { label: 'DC Fast Charging', value: '10–80% in roughly 45 min' },
            { label: 'Dimensions (L×W×H)', value: '4,285 × 1,800 × 1,640 mm' },
            { label: 'Wheelbase', value: '2,700 mm' }
          ],
          colors: [
            { name: 'Enticing Silver', tone: 'silver' },
            { name: 'Sportin Red', tone: 'red' },
            { name: 'Land Breeze Green (Dual-Tone)', tone: 'green' }
          ]
        }
      ]
    },

    'hyundai-india': {
      slug: 'hyundai-india',
      brandKey: 'hyundai-india',
      defaultTheme: 'light',
      name: 'Hyundai India',
      evBrand: 'Hyundai EV',
      tagline: 'Progress for Humanity',
      wordmarkPlaceholder: 'HYUNDAI MOTOR INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/hyundai-ioniq-5.jpg',
      heroCaption: 'Hyundai Ioniq 5 — E-GMP Flagship',
      officialUrl: 'https://www.hyundai.com/in/en',
      evUrl: 'https://www.hyundai.com/in/en',
      checkedDate: CHECKED,
      shortDescription: 'Hyundai Motor India offers electric mobility across two tiers: the mass-market Creta Electric SUV and the 800V E-GMP flagship Ioniq 5 crossover.',
      quickFacts: [
        { value: '2', count: 2, label: 'Passenger EV models (Creta Electric & Ioniq 5)' },
        { value: '42 – 84 kWh', label: 'Battery pack span' },
        { value: 'Up to 690 km', label: 'ARAI-claimed range (Ioniq 5 facelift)' },
        { value: '18 min', label: '350 kW DC fast charge (Ioniq 5, 10–80%)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'ioniq-5',
          name: 'Ioniq 5',
          segment: 'Flagship Crossover',
          image: 'assets/images/hyundai-ioniq-5.jpg',
          imageAlt: 'Hyundai Ioniq 5 electric crossover',
          startingPrice: '₹55.70 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '84 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 690 km ARAI',
          variants: [
            { name: 'RWD (Facelift)', battery: '84 kWh', range: 'Up to 690 km ARAI', price: '₹55.70 lakh', notes: '229 PS / 350 Nm' }
          ],
          specs: [
            { label: 'Platform', value: 'E-GMP (RWD)' },
            { label: 'Battery Capacity', value: '84 kWh liquid-cooled Li-ion' },
            { label: 'Claimed Range', value: 'Up to 690 km ARAI' },
            { label: 'Motor / Torque', value: '229 PS / 350 Nm' },
            { label: 'DC Fast Charging', value: '10–80% in ~18 min (350 kW DC)' },
            { label: 'Dimensions', value: '4,655 × 1,890 × 1,625 mm (3,000 mm wheelbase)' }
          ],
          colors: [
            { name: 'Titan Grey', tone: 'grey' },
            { name: 'Optic White', tone: 'white' },
            { name: 'Midnight Black Pearl', tone: 'black' },
            { name: 'Gravity Gold Matte', tone: 'gold' }
          ]
        },
        {
          id: 'creta-electric',
          name: 'Creta Electric',
          segment: 'Mid-Size SUV',
          image: 'assets/images/hyundai-creta-ev.jpg',
          imageAlt: 'Hyundai Creta Electric SUV preview',
          startingPrice: '₹18.03 lakh – ₹26.42 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '42 / 51.4 kWh',
          batteryGroup: 'mid',
          rangeSummary: '390–420 km (42 kWh) / up to 510 km (51.4 kWh)',
          variants: [
            { name: 'Standard Range (42 kWh)', battery: '42 kWh', range: '390–420 km', price: 'From ₹18.03 lakh', notes: 'BaaS options available' },
            { name: 'Long Range (51.4 kWh)', battery: '51.4 kWh', range: 'Up to 510 km', price: 'Up to ₹26.42 lakh', notes: 'DC 10–80% ~39 min' }
          ],
          specs: [
            { label: 'Battery Options', value: '42 kWh / 51.4 kWh' },
            { label: 'Claimed Range', value: '390–420 km (42 kWh) / up to 510 km (51.4 kWh)' },
            { label: 'DC Fast Charging', value: '10–80% in ~39 min' },
            { label: 'Price Range', value: '₹18.03 lakh – ₹26.42 lakh ex-showroom' }
          ],
          colors: [
            { name: 'Titanium Black', tone: 'black' },
            { name: 'Atlas White', tone: 'white' },
            { name: 'Fiery Red', tone: 'red' },
            { name: 'Starry Night', tone: 'navy' },
            { name: 'Ocean Blue', tone: 'blue' },
            { name: 'Robust Emerald Matte', tone: 'green' }
          ]
        }
      ]
    },

    'mg-motor': {
      slug: 'mg-motor',
      brandKey: 'mg-motor',
      defaultTheme: 'light',
      name: 'JSW MG Motor India',
      evBrand: 'MG EV & MG Select',
      tagline: 'EVs Across Every Segment',
      wordmarkPlaceholder: 'JSW MG MOTOR INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/mg-windsor-ev.jpg',
      heroCaption: 'MG Windsor EV shown',
      officialUrl: 'https://www.mgmotor.co.in/',
      evUrl: 'https://www.mgmotor.co.in/',
      checkedDate: CHECKED,
      shortDescription: 'JSW MG Motor India sells one of the widest EV lineups in India—from the urban Comet EV and Windsor EV CUV (with optional BaaS battery rental) to the ZS EV and Cyberster roadster.',
      quickFacts: [
        { value: '4', count: 4, label: 'Passenger EVs in India' },
        { value: '17.3 – 77 kWh', label: 'Battery capacity span' },
        { value: '230 – 580 km', label: 'Claimed range span' },
        { value: '₹7.62L+', label: 'Entry ex-showroom price (Comet EV)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'windsor-ev',
          name: 'MG Windsor EV',
          segment: 'Crossover Utility Vehicle',
          image: 'assets/images/mg-windsor-ev.jpg',
          imageAlt: 'MG Windsor EV electric crossover',
          startingPrice: '₹13.50 lakh – ₹19.15 lakh ex-showroom',
          priceBand: 'under-15',
          batterySummary: '38 / 52.9 kWh',
          batteryGroup: 'mid',
          rangeSummary: '332 km (38 kWh) / 449 km (52.9 kWh Pro)',
          variants: [
            { name: 'Standard Pack (38 kWh)', battery: '38 kWh', range: 'Up to 332 km', price: 'From ₹13.50 lakh', notes: 'BaaS option available' },
            { name: 'Pro Pack (52.9 kWh)', battery: '52.9 kWh', range: 'Up to 449 km', price: 'Up to ₹19.15 lakh', notes: 'Prismatic cell pack' }
          ],
          specs: [
            { label: 'Battery Options', value: '38 kWh / 52.9 kWh' },
            { label: 'Certified Range', value: '332 km (38 kWh) / 449 km (52.9 kWh)' },
            { label: 'Purchase Models', value: 'Outright or BaaS battery rental' }
          ],
          colors: [
            { name: 'Starry Black', tone: 'black' },
            { name: 'Pearl White', tone: 'white' },
            { name: 'Clay Beige', tone: 'beige' },
            { name: 'Turquoise Green', tone: 'teal' }
          ]
        },
        {
          id: 'zs-ev',
          name: 'MG ZS EV',
          segment: 'Electric SUV',
          image: 'assets/images/mg-zs-ev.jpg',
          imageAlt: 'MG ZS EV SUV preview',
          startingPrice: '₹17.99 lakh – ₹20.49 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '50.3 kWh',
          batteryGroup: 'mid',
          rangeSummary: '461 km claimed',
          variants: [
            { name: 'Excite / Exclusive / Exclusive Pro', battery: '50.3 kWh', range: '461 km', price: '₹17.99–20.49 lakh', notes: '177 PS / 280 Nm FWD' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '50.3 kWh' },
            { label: 'Claimed Range', value: '461 km' },
            { label: 'Motor / Torque', value: '177 PS / 280 Nm (FWD)' }
          ],
          colors: [
            { name: 'Glaze Red', tone: 'red' },
            { name: 'Aurora Silver', tone: 'silver' },
            { name: 'Starry Black', tone: 'black' },
            { name: 'Candy White', tone: 'white' }
          ]
        },
        {
          id: 'comet-ev',
          name: 'MG Comet EV',
          segment: 'Urban Micro EV',
          image: 'assets/images/mg-comet-ev.jpg',
          imageAlt: 'MG Comet EV urban hatchback preview',
          startingPrice: '₹7.62 lakh – ₹9.99 lakh ex-showroom',
          priceBand: 'under-15',
          batterySummary: '17.3 kWh',
          batteryGroup: 'small',
          rangeSummary: 'Up to 230 km',
          variants: [
            { name: 'Pace / Play / Plush', battery: '17.3 kWh', range: 'Up to 230 km', price: '₹7.62–9.99 lakh', notes: '42 PS / 110 Nm RWD' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '17.3 kWh prismatic Li-ion' },
            { label: 'Claimed Range', value: 'Up to 230 km' },
            { label: 'Motor / Torque', value: '42 PS / 110 Nm (RWD)' }
          ],
          colors: [
            { name: 'Apple Green', tone: 'green' },
            { name: 'Candy White', tone: 'white' },
            { name: 'Aurora Silver', tone: 'silver' },
            { name: 'Starry Black', tone: 'black' }
          ]
        },
        {
          id: 'cyberster',
          name: 'MG Cyberster',
          segment: 'Electric Roadster',
          image: 'assets/images/mg-cyberster.jpg',
          imageAlt: 'MG Cyberster electric roadster preview',
          startingPrice: '₹82.50 lakh – ₹87.49 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '77 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 580 km MIDC',
          variants: [
            { name: 'AWD Dual-Motor (MG Select)', battery: '77 kWh', range: 'Up to 580 km MIDC', price: '₹82.50–87.49 lakh', notes: '510 PS / 725 Nm; 0–100 in 3.2 s' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '77 kWh' },
            { label: 'Claimed Range', value: 'Up to 580 km MIDC' },
            { label: 'Power / Torque', value: '510 PS / 725 Nm (AWD)' },
            { label: '0–100 km/h', value: '3.2 s' }
          ],
          colors: [
            { name: 'Flare Red', tone: 'red' },
            { name: 'Nuclear Yellow', tone: 'yellow' },
            { name: 'Andes Grey', tone: 'grey' },
            { name: 'Modern Beige', tone: 'beige' },
            { name: 'Irises Cyan', tone: 'teal' }
          ]
        }
      ]
    },

    'byd-india': {
      slug: 'byd-india',
      brandKey: 'byd-india',
      defaultTheme: 'dark',
      name: 'BYD India',
      evBrand: 'BYD Blade Battery EVs',
      tagline: 'Build Your Dreams',
      wordmarkPlaceholder: 'BYD AUTO INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/byd-seal.jpg',
      heroCaption: 'BYD Seal electric sedan shown',
      officialUrl: 'https://www.bydautoindia.com/',
      evUrl: 'https://www.byd.com/in',
      checkedDate: CHECKED,
      shortDescription: 'BYD Auto India markets passenger electric SUVs, MPVs, and performance sedans powered by BYD Blade Battery and Cell-to-Body (CTB) engineering.',
      quickFacts: [
        { value: '4', count: 4, label: 'Passenger EVs in India' },
        { value: '49.92 – 82.56 kWh', label: 'Blade Battery range' },
        { value: '420 – 650 km', label: 'Claimed range span' },
        { value: '₹24.99L+', label: 'Entry ex-showroom (Atto 3)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'seal',
          name: 'BYD Seal',
          segment: 'Electric Sedan',
          image: 'assets/images/byd-seal.jpg',
          imageAlt: 'BYD Seal electric sedan',
          startingPrice: '₹41.00 lakh – ₹53.15 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '61.44 / 82.56 kWh',
          batteryGroup: 'large',
          rangeSummary: '510 – 650 km',
          variants: [
            { name: 'Dynamic', battery: '61.44 kWh', range: 'From 510 km', price: 'From ₹41.00 lakh', notes: 'RWD' },
            { name: 'Premium / Performance', battery: '82.56 kWh', range: 'Up to 650 km', price: 'Up to ₹53.15 lakh', notes: 'RWD / AWD' }
          ],
          specs: [
            { label: 'Battery Options', value: '61.44 kWh / 82.56 kWh Blade Battery' },
            { label: 'Claimed Range', value: '510 km – 650 km' },
            { label: 'Price Range', value: '₹41.00 lakh – ₹53.15 lakh ex-showroom' }
          ],
          colors: [
            { name: 'Aurora White', tone: 'white' },
            { name: 'Cosmos Black', tone: 'black' },
            { name: 'Atlantis Grey', tone: 'grey' },
            { name: 'Arctic Blue', tone: 'blue' }
          ]
        },
        {
          id: 'atto-3',
          name: 'BYD Atto 3',
          segment: 'Electric SUV',
          image: 'assets/images/byd-atto-3.jpg',
          imageAlt: 'BYD Atto 3 electric SUV preview',
          startingPrice: '₹24.99 lakh – ₹34.49 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '49.92 / 60.48 kWh',
          batteryGroup: 'mid',
          rangeSummary: '468 km (Dynamic) / 521 km (Premium & Superior) ARAI',
          variants: [
            { name: 'Dynamic', battery: '49.92 kWh', range: '468 km ARAI', price: 'From ₹24.99 lakh', notes: 'Blade Battery' },
            { name: 'Premium / Superior', battery: '60.48 kWh', range: '521 km ARAI', price: 'Up to ₹34.49 lakh', notes: 'Blade Battery' }
          ],
          specs: [
            { label: 'Battery Options', value: '49.92 kWh / 60.48 kWh Blade Battery' },
            { label: 'Claimed Range', value: '468 km / 521 km ARAI' }
          ],
          colors: [
            { name: 'Ski White', tone: 'white' },
            { name: 'Surf Blue', tone: 'blue' },
            { name: 'Harbour Grey', tone: 'grey' },
            { name: 'Cosmos Black', tone: 'black' }
          ]
        },
        {
          id: 'emax-7',
          name: 'BYD eMAX 7',
          segment: 'Electric MPV',
          image: 'assets/images/byd-emax-7.jpg',
          imageAlt: 'BYD eMAX 7 electric MPV preview',
          startingPrice: '₹26.90 lakh – ₹29.90 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '55.4 / 71.8 kWh',
          batteryGroup: 'large',
          rangeSummary: '420 km (55.4 kWh) / 530 km (71.8 kWh) ARAI',
          variants: [
            { name: 'Premium', battery: '55.4 kWh', range: '420 km ARAI', price: 'From ₹26.90 lakh', notes: 'Blade Battery' },
            { name: 'Superior', battery: '71.8 kWh', range: '530 km ARAI', price: 'Up to ₹29.90 lakh', notes: 'Blade Battery' }
          ],
          specs: [
            { label: 'Battery Options', value: '55.4 kWh / 71.8 kWh Blade Battery' },
            { label: 'Claimed Range', value: '420 km / 530 km ARAI' }
          ],
          colors: [
            { name: 'Crystal White', tone: 'white' },
            { name: 'Harbour Grey', tone: 'grey' },
            { name: 'Quartz Blue', tone: 'blue' },
            { name: 'Cosmos Black', tone: 'black' }
          ]
        },
        {
          id: 'sealion-7',
          name: 'BYD Sealion 7',
          segment: 'Performance SUV',
          image: 'assets/images/byd-sealion-7.jpg',
          imageAlt: 'BYD Sealion 7 electric SUV preview',
          startingPrice: 'Around ₹50.60 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '82.56 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 567 km NEDC',
          variants: [
            { name: 'Sealion 7', battery: '82.56 kWh', range: 'Up to 567 km NEDC', price: '~₹50.60 lakh', notes: 'Cell-to-Body (CTB)' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '82.56 kWh Blade Battery (CTB)' },
            { label: 'Claimed Range', value: 'Up to 567 km NEDC' }
          ],
          colors: [
            { name: 'Shark Grey', tone: 'grey' },
            { name: 'Aurora White', tone: 'white' },
            { name: 'Cosmos Black', tone: 'black' },
            { name: 'Atlantis White', tone: 'white' }
          ]
        }
      ]
    },

    'kia-india': {
      slug: 'kia-india',
      brandKey: 'kia-india',
      defaultTheme: 'dark',
      name: 'Kia India',
      evBrand: 'Kia Electric',
      tagline: 'Movement that inspires',
      wordmarkPlaceholder: 'KIA INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/kia-ev6.jpg',
      heroCaption: 'Kia EV6 crossover shown',
      officialUrl: 'https://www.kia.com/in/',
      evUrl: 'https://www.kia.com/in/',
      checkedDate: CHECKED,
      shortDescription: 'Kia India offers dedicated electric vehicles across three price tiers: the India-tailored Syros EV, the 800V EV6 crossover, and the 3-row flagship EV9 SUV.',
      quickFacts: [
        { value: '3', count: 3, label: 'Electric models (Syros EV, EV6, EV9)' },
        { value: '51.4 – 99.8 kWh', label: 'Long-range battery span' },
        { value: '526 – 708 km', label: 'Claimed range span' },
        { value: '₹13.49L+', label: 'Entry ex-showroom (Syros EV)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'ev6',
          name: 'Kia EV6',
          segment: 'Electric Crossover',
          image: 'assets/images/kia-ev6.jpg',
          imageAlt: 'Kia EV6 electric crossover',
          startingPrice: '₹60.95 lakh – ₹65.95 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '77.4 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 708 km (cycle varies)',
          variants: [
            { name: 'RWD / AWD', battery: '77.4 kWh', range: 'Up to 708 km', price: '₹60.95–65.95 lakh', notes: '800V charging architecture' }
          ],
          specs: [
            { label: 'Architecture', value: '800V ultra-fast charging' },
            { label: 'Battery Capacity', value: '77.4 kWh' },
            { label: 'Claimed Range', value: 'Up to 708 km (ARAI/WLTP varies)' }
          ],
          colors: [
            { name: 'Runway Red', tone: 'red' },
            { name: 'Snow White Pearl', tone: 'white' },
            { name: 'Aurora Black Pearl', tone: 'black' },
            { name: 'Yacht Blue', tone: 'blue' },
            { name: 'Gravity Grey', tone: 'grey' }
          ]
        },
        {
          id: 'ev9',
          name: 'Kia EV9',
          segment: '3-Row Flagship SUV',
          image: 'assets/images/kia-ev9.jpg',
          imageAlt: 'Kia EV9 3-row electric SUV preview',
          startingPrice: 'Around ₹1.30 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '99.8 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 561 km ARAI/WLTP',
          variants: [
            { name: 'Dual-Motor AWD', battery: '99.8 kWh', range: 'Up to 561 km ARAI/WLTP', price: '~₹1.30 crore', notes: '3-row relaxation seating' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '99.8 kWh' },
            { label: 'Claimed Range', value: 'Up to 561 km ARAI/WLTP' },
            { label: 'Drivetrain', value: 'Dual-motor AWD' }
          ],
          colors: [
            { name: 'Ocean Blue', tone: 'blue' },
            { name: 'Snow White Pearl', tone: 'white' },
            { name: 'Pebble Grey', tone: 'grey' },
            { name: 'Aurora Black Pearl', tone: 'black' },
            { name: 'Flare Red', tone: 'red' }
          ]
        },
        {
          id: 'syros-ev',
          name: 'Kia Syros EV',
          segment: 'Urban Compact Crossover',
          image: 'assets/images/kia-ev6.jpg',
          imageAlt: 'Kia Syros EV compact crossover preview',
          startingPrice: '₹13.49 lakh – ₹19.99 lakh ex-showroom',
          priceBand: 'under-15',
          batterySummary: 'Up to 51.4 kWh',
          batteryGroup: 'mid',
          rangeSummary: 'Up to 526 km (51.4 kWh)',
          variants: [
            { name: 'City / Extended Range', battery: 'Up to 51.4 kWh', range: 'Up to 526 km', price: '₹13.49–19.99 lakh', notes: 'DC 10–80% ~39 min' }
          ],
          specs: [
            { label: 'Battery', value: 'City pack & 51.4 kWh Extended Range' },
            { label: 'Claimed Range', value: 'Up to 526 km' },
            { label: 'DC Fast Charging', value: '10–80% in ~39 min' }
          ],
          colors: [
            { name: 'Pewter Olive', tone: 'green' },
            { name: 'Xclusive Matte Graphite', tone: 'grey' }
          ]
        }
      ]
    },

    'citroen-india': {
      slug: 'citroen-india',
      brandKey: 'citroen-india',
      defaultTheme: 'light',
      name: 'Citroën India',
      evBrand: 'Citroën ë-Series',
      tagline: 'Comfort & Urban Electric',
      wordmarkPlaceholder: 'CITROËN INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/citroen-ec3.jpg',
      heroCaption: 'Citroën ëC3 shown',
      officialUrl: 'https://www.citroen.in/',
      evUrl: 'https://www.citroen.in/',
      checkedDate: CHECKED,
      shortDescription: 'Citroën India offers the locally manufactured ëC3 electric hatchback-crossover built with a 29.2 kWh LFP battery pack and 180 mm ground clearance.',
      quickFacts: [
        { value: '29.2 kWh', label: 'LFP battery capacity' },
        { value: '320 km', label: 'ARAI-certified range' },
        { value: '180 mm', label: 'Ground clearance' },
        { value: '₹11.99L – ₹13.53L', label: 'Ex-showroom price range' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'ec3',
          name: 'Citroën ëC3',
          segment: 'Electric Hatch / Crossover',
          image: 'assets/images/citroen-ec3.jpg',
          imageAlt: 'Citroën ëC3 electric hatchback',
          startingPrice: '₹11.99 lakh – ₹13.53 lakh ex-showroom',
          priceBand: 'under-15',
          batterySummary: '29.2 kWh LFP',
          batteryGroup: 'small',
          rangeSummary: '320 km ARAI',
          variants: [
            { name: 'ëC3 Lineup', battery: '29.2 kWh LFP', range: '320 km ARAI', price: '₹11.99–13.53 lakh', notes: '42 kW (57 PS) / 143 Nm' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '29.2 kWh LFP' },
            { label: 'Claimed Range', value: '320 km ARAI' },
            { label: 'Motor / Torque', value: '42 kW (~57 PS) / 143 Nm' },
            { label: 'Ground Clearance', value: '180 mm' }
          ],
          colors: [
            { name: 'Polar White', tone: 'white' },
            { name: 'Galaxy Blue', tone: 'blue' },
            { name: 'Perla Nera Black', tone: 'black' },
            { name: 'Zesty Orange (Dual-Tone)', tone: 'orange' }
          ]
        }
      ]
    },

    'vinfast-india': {
      slug: 'vinfast-india',
      brandKey: 'vinfast-india',
      defaultTheme: 'dark',
      name: 'VinFast India',
      evBrand: 'VinFast eSUVs',
      tagline: 'Boundless Together',
      wordmarkPlaceholder: 'VINFAST INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/vinfast-vf7.jpg',
      heroCaption: 'VinFast VF 7 electric SUV shown',
      officialUrl: 'https://www.vinfastauto.in/',
      evUrl: 'https://www.vinfastauto.in/',
      checkedDate: CHECKED,
      shortDescription: 'VinFast enters the Indian EV market with the VF 6 compact 5-seater eSUV and VF 7 mid-size eSUV, equipped with Level-2 ADAS and connected smart features.',
      quickFacts: [
        { value: '2', count: 2, label: 'Passenger eSUVs (VF 6 & VF 7)' },
        { value: '59.6 – 70.8 kWh', label: 'Battery pack options' },
        { value: '463 – 532 km', label: 'Claimed range span' },
        { value: '₹18.19L+', label: 'Entry ex-showroom (VF 6)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'vf-7',
          name: 'VinFast VF 7',
          segment: 'Mid-Size eSUV',
          image: 'assets/images/vinfast-vf7.jpg',
          imageAlt: 'VinFast VF 7 electric SUV',
          startingPrice: '₹22.99 lakh – ₹28.09 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: 'Up to 70.8 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 532 km',
          variants: [
            { name: 'FWD / AWD Trims', battery: 'Up to 70.8 kWh', range: 'Up to 532 km', price: '₹22.99–28.09 lakh', notes: '5-seater mid-size eSUV' }
          ],
          specs: [
            { label: 'Battery', value: 'Up to 70.8 kWh' },
            { label: 'Claimed Range', value: 'Up to 532 km' },
            { label: 'Drivetrain', value: 'FWD / AWD options' }
          ],
          colors: [
            { name: 'Infinity Blanc', tone: 'white' },
            { name: 'Jet Black', tone: 'black' },
            { name: 'Desat Silver', tone: 'silver' },
            { name: 'Zenith Grey', tone: 'grey' },
            { name: 'Solar Ruby', tone: 'red' },
            { name: 'Ivy Green', tone: 'green' },
            { name: 'Moonlight Ocean', tone: 'blue' }
          ]
        },
        {
          id: 'vf-6',
          name: 'VinFast VF 6',
          segment: 'Compact eSUV',
          image: 'assets/images/vinfast-vf6.jpg',
          imageAlt: 'VinFast VF 6 compact eSUV preview',
          startingPrice: '₹18.19 lakh – ₹20.09 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '59.6 kWh',
          batteryGroup: 'large',
          rangeSummary: '463 – 468 km claimed',
          variants: [
            { name: 'VF 6 Trims', battery: '59.6 kWh', range: '463 – 468 km', price: '₹18.19–20.09 lakh', notes: '177 / 204 PS; Level-2 ADAS' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '59.6 kWh' },
            { label: 'Claimed Range', value: '463 – 468 km' },
            { label: 'Power', value: '177 PS / 204 PS' },
            { label: 'Safety', value: 'Level-2 ADAS' }
          ],
          colors: [
            { name: 'Infinity Blanc', tone: 'white' },
            { name: 'Jet Black', tone: 'black' },
            { name: 'Solar Ruby', tone: 'red' },
            { name: 'Ivy Green', tone: 'green' }
          ]
        }
      ]
    },

    'tesla-india': {
      slug: 'tesla-india',
      brandKey: 'tesla-india',
      defaultTheme: 'light',
      name: 'Tesla India',
      evBrand: 'Tesla',
      tagline: 'Pure Electric Architecture',
      wordmarkPlaceholder: 'TESLA (Wordmark Placeholder)',
      heroImage: 'assets/images/tesla-model-y.jpg',
      heroCaption: 'Tesla Model Y crossover shown',
      officialUrl: 'https://www.tesla.com/',
      evUrl: 'https://www.tesla.com/',
      checkedDate: CHECKED,
      shortDescription: 'Tesla operates in India with experience centers across major metros and configures the Model Y electric crossover in Standard RWD and Long Range RWD formats.',
      quickFacts: [
        { value: '500 – 622 km', label: 'WLTP / claimed range span' },
        { value: '15.4" + 8"', label: 'Front & rear passenger displays' },
        { value: 'RWD', label: 'India Model Y drivetrain formats' },
        { value: '₹50.89L – ₹67.89L', label: 'Indicative ex-showroom range' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'model-y',
          name: 'Tesla Model Y',
          segment: 'Mid-Size Crossover',
          image: 'assets/images/tesla-model-y.jpg',
          imageAlt: 'Tesla Model Y electric crossover',
          startingPrice: '₹50.89 lakh – ₹67.89 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: 'Not available',
          batteryGroup: 'tba',
          rangeSummary: '~500 km (Standard RWD WLTP) / ~622 km (Long Range RWD)',
          variants: [
            { name: 'Standard RWD', battery: 'Not available', range: '~500 km (WLTP)', price: 'From ₹50.89 lakh', notes: 'Dual screens, frunk' },
            { name: 'Long Range RWD', battery: 'Not available', range: '~622 km', price: 'Up to ₹67.89 lakh', notes: 'Ventilated seats' }
          ],
          specs: [
            { label: 'Claimed Range', value: '~500 km (WLTP Standard RWD) / ~622 km (Long Range RWD)' },
            { label: 'Battery Capacity', value: 'Not available' },
            { label: 'Interior', value: '15.4-inch front + 8-inch rear screen, ventilated seats, frunk' }
          ],
          colors: [
            { name: 'Stealth Grey (Standard)', tone: 'grey' },
            { name: 'Pearl White Multi-Coat', tone: 'white' },
            { name: 'Diamond Black', tone: 'black' },
            { name: 'Glacier Blue', tone: 'blue' },
            { name: 'Quicksilver', tone: 'silver' },
            { name: 'Ultra Red', tone: 'red' }
          ]
        }
      ]
    },

    'bmw-india': {
      slug: 'bmw-india',
      brandKey: 'bmw-india',
      defaultTheme: 'light',
      name: 'BMW India',
      evBrand: 'BMW i',
      tagline: 'Sheer Electric Driving Pleasure',
      wordmarkPlaceholder: 'BMW INDIA • BMW i (Wordmark Placeholder)',
      heroImage: 'assets/images/bmw-ix1.jpg',
      heroCaption: 'BMW iX1 electric SAV shown',
      officialUrl: 'https://www.bmw.in/',
      evUrl: 'https://www.bmw.in/',
      checkedDate: CHECKED,
      shortDescription: 'BMW India fields a broad five-model luxury EV range under BMW i: the locally assembled iX1 Long Wheelbase, i4 Gran Coupé, i5 LWB, i7 flagship limousine, and carbon-cage iX SAV.',
      quickFacts: [
        { value: '5', count: 5, label: 'BMW i models in India' },
        { value: '66.4 – 112.5 kWh', label: 'Battery pack span' },
        { value: '483 – 686 km', label: 'Claimed range span' },
        { value: '₹54.70L+', label: 'Entry ex-showroom (iX1 LWB)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'ix1',
          name: 'BMW iX1 (LWB)',
          segment: 'Compact Electric SAV',
          image: 'assets/images/bmw-ix1.jpg',
          imageAlt: 'BMW iX1 electric SUV',
          startingPrice: '₹54.70 lakh – ₹57.59 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '66.4 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 531 km MIDC',
          variants: [
            { name: 'eDrive20L M Sport', battery: '66.4 kWh', range: 'Up to 531 km MIDC', price: '₹54.70–57.59 lakh', notes: '204 PS / 250 Nm; 0–100 in 8.6 s' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '66.4 kWh' },
            { label: 'Claimed Range', value: 'Up to 531 km MIDC' },
            { label: 'Motor / Torque', value: '204 PS (201 bhp) / 250 Nm' },
            { label: '0–100 km/h / Top Speed', value: '8.6 s / 175 km/h' }
          ],
          colors: [
            { name: 'Skyscraper Grey Metallic', tone: 'grey' },
            { name: 'Mineral White Metallic', tone: 'white' },
            { name: 'Carbon Black Metallic', tone: 'black' },
            { name: 'Portimao Blue Metallic', tone: 'blue' },
            { name: 'Sparkling Copper Grey', tone: 'copper' }
          ]
        },
        {
          id: 'i4',
          name: 'BMW i4',
          segment: 'Gran Coupé',
          image: 'assets/images/bmw-i4.jpg',
          imageAlt: 'BMW i4 Gran Coupé preview',
          startingPrice: '₹76.24 lakh – ₹81.47 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '70.2 / 83.9 kWh',
          batteryGroup: 'large',
          rangeSummary: '483 km (eDrive35) / 590 km (eDrive40)',
          variants: [
            { name: 'eDrive35 M Sport', battery: '70.2 kWh', range: 'Up to 483 km', price: 'From ₹76.24 lakh', notes: 'RWD' },
            { name: 'eDrive40 M Sport', battery: '83.9 kWh', range: 'Up to 590 km', price: 'Up to ₹81.47 lakh', notes: '335 bhp / 430 Nm; 0–100 ~5.7 s' }
          ],
          specs: [
            { label: 'Battery Options', value: '70.2 kWh / 83.9 kWh' },
            { label: 'Claimed Range', value: '483 km / 590 km' },
            { label: 'Power / Torque', value: '335 bhp / 430 Nm (RWD)' }
          ],
          colors: [
            { name: 'Brooklyn Grey Metallic', tone: 'grey' },
            { name: 'Mineral White', tone: 'white' },
            { name: 'Portimao Blue Metallic', tone: 'blue' },
            { name: 'Black Sapphire', tone: 'black' }
          ]
        },
        {
          id: 'i5',
          name: 'BMW i5 (LWB)',
          segment: 'Executive Sedan',
          image: 'assets/images/bmw-i5.jpg',
          imageAlt: 'BMW i5 LWB preview',
          startingPrice: 'From ₹79.60 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '~81.2 – 81.6 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 669 km (WLTP/MIDC varies)',
          variants: [
            { name: 'i5 LWB', battery: '~81.2–81.6 kWh', range: 'Up to 669 km', price: 'From ₹79.60 lakh', notes: '~268 bhp; DC 10–80% ~30 min' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '~81.2 – 81.6 kWh' },
            { label: 'Claimed Range', value: 'Up to 669 km (WLTP/MIDC)' },
            { label: 'DC Fast Charging', value: '10–80% in ~30 min' }
          ],
          colorsMessage: 'Colors coming soon',
          colors: []
        },
        {
          id: 'i7',
          name: 'BMW i7',
          segment: 'Flagship Limousine',
          image: 'assets/images/bmw-i7.jpg',
          imageAlt: 'BMW i7 luxury sedan preview',
          startingPrice: '₹1.95 crore – ₹2.65 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '101.7 – 112.5 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 611 – 686 km',
          variants: [
            { name: 'eDrive50 / xDrive60 / M70', battery: '101.7–112.5 kWh', range: '611–686 km', price: '₹1.95–2.65 crore', notes: '449–671 bhp; up to 1,100 Nm' }
          ],
          specs: [
            { label: 'Battery Options', value: '101.7 – 112.5 kWh' },
            { label: 'Claimed Range', value: 'Up to 611 – 686 km' },
            { label: '0–100 km/h (M70)', value: '3.8 s (250 km/h top speed)' }
          ],
          colors: [
            { name: 'Black Sapphire', tone: 'black' },
            { name: 'Mineral White', tone: 'white' },
            { name: 'Oxide Grey', tone: 'grey' },
            { name: 'Aventurine Red', tone: 'crimson' },
            { name: 'Dravit Grey', tone: 'grey' }
          ]
        },
        {
          id: 'ix',
          name: 'BMW iX',
          segment: 'Luxury Electric SAV',
          image: 'assets/images/bmw-ix.jpg',
          imageAlt: 'BMW iX electric SAV preview',
          startingPrice: '₹1.40 crore ex-showroom (xDrive50)',
          priceBand: '15-plus',
          batterySummary: '111.5 kWh',
          batteryGroup: 'large',
          rangeSummary: '575 – 635 km WLTP',
          variants: [
            { name: 'xDrive50', battery: '111.5 kWh', range: '575–635 km WLTP', price: '₹1.40 crore', notes: '516 bhp / 765 Nm AWD' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '111.5 kWh' },
            { label: 'Claimed Range', value: '575 – 635 km WLTP' },
            { label: 'Power / Torque', value: '516 bhp (523 PS) / 765 Nm AWD' }
          ],
          colors: [
            { name: 'Oxide Grey Metallic', tone: 'grey' },
            { name: 'Mineral White', tone: 'white' },
            { name: 'Phytonic Blue', tone: 'blue' },
            { name: 'Black Sapphire', tone: 'black' },
            { name: 'Storm Bay Metallic', tone: 'silver' }
          ]
        }
      ]
    },

    'mercedes-benz': {
      slug: 'mercedes-benz',
      brandKey: 'mercedes-benz',
      defaultTheme: 'dark',
      name: 'Mercedes-Benz India',
      evBrand: 'Mercedes-Benz EQ',
      tagline: 'All-Electric Luxury',
      wordmarkPlaceholder: 'MERCEDES-BENZ INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/mercedes-eqs.jpg',
      heroCaption: 'Mercedes-Benz EQS flagship shown',
      officialUrl: 'https://www.mercedes-benz.co.in/',
      evUrl: 'https://www.mercedes-benz.co.in/',
      checkedDate: CHECKED,
      shortDescription: 'Mercedes-Benz India offers a full luxury EQ electric portfolio spanning the EQA and 7-seat EQB SUVs through the EQE SUV and the 800+ km ARAI-rated EQS Sedan & SUV.',
      quickFacts: [
        { value: '5', count: 5, label: 'EQ body styles in India' },
        { value: '66.5 – 122 kWh', label: 'Battery capacity span' },
        { value: 'Up to 857 km', label: 'ARAI-rated range (EQS Sedan)' },
        { value: '₹67.20L+', label: 'Entry ex-showroom (EQA)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'eqs',
          name: 'Mercedes-Benz EQS Sedan',
          segment: 'Flagship Sedan',
          image: 'assets/images/mercedes-eqs.jpg',
          imageAlt: 'Mercedes-Benz EQS electric sedan',
          startingPrice: '₹1.30 crore – ₹1.63 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '107.8 kWh',
          batteryGroup: 'large',
          rangeSummary: '813 – 857 km ARAI',
          variants: [
            { name: 'EQS 580 4MATIC / AMG', battery: '107.8 kWh', range: '813–857 km ARAI', price: '₹1.30–1.63 crore', notes: '536–750+ bhp AWD; Hyperscreen' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '107.8 kWh' },
            { label: 'Claimed Range', value: '813 – 857 km ARAI' },
            { label: 'Features', value: '56-inch MBUX Hyperscreen, AIRMATIC, rear-axle steering' }
          ],
          colors: [
            { name: 'Hypnotic Teal', tone: 'teal' },
            { name: 'Obsidian Black', tone: 'black' },
            { name: 'Selenite Grey', tone: 'grey' },
            { name: 'Diamond White Bright', tone: 'white' },
            { name: 'Sodalite Blue', tone: 'navy' }
          ]
        },
        {
          id: 'eqa',
          name: 'Mercedes-Benz EQA',
          segment: 'Compact Luxury SUV',
          image: 'assets/images/mercedes-eqa.jpg',
          imageAlt: 'Mercedes-Benz EQA preview',
          startingPrice: 'Around ₹67.20 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '70.5 kWh',
          batteryGroup: 'large',
          rangeSummary: '497 – 560 km WLTP',
          variants: [
            { name: 'EQA 250+', battery: '70.5 kWh', range: '497–560 km WLTP', price: '~₹67.20 lakh', notes: '~188 hp / 385 Nm' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '70.5 kWh' },
            { label: 'Claimed Range', value: '497 – 560 km WLTP' }
          ],
          colors: [
            { name: 'Polar White', tone: 'white' },
            { name: 'Cosmos Black', tone: 'black' },
            { name: 'Mountain Grey', tone: 'grey' },
            { name: 'High-Tech Silver', tone: 'silver' },
            { name: 'Spectral Blue', tone: 'blue' }
          ]
        },
        {
          id: 'eqb',
          name: 'Mercedes-Benz EQB',
          segment: '7-Seat Luxury SUV',
          image: 'assets/images/mercedes-eqb.jpg',
          imageAlt: 'Mercedes-Benz EQB preview',
          startingPrice: '₹72.20 lakh – ₹78.90 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '66.5 / 70.5 kWh',
          batteryGroup: 'large',
          rangeSummary: '397 – 535 km',
          variants: [
            { name: 'EQB 250+ / 350 4MATIC', battery: '66.5 / 70.5 kWh', range: '397–535 km', price: '₹72.20–78.90 lakh', notes: 'Up to 7 seats' }
          ],
          specs: [
            { label: 'Battery Options', value: '66.5 kWh / 70.5 kWh' },
            { label: 'Claimed Range', value: '397 – 535 km' },
            { label: 'Seating', value: 'Up to 7 passengers' }
          ],
          colors: [
            { name: 'Cosmos Black', tone: 'black' },
            { name: 'Polar White', tone: 'white' },
            { name: 'Mountain Grey', tone: 'grey' },
            { name: 'Patagonia Red Metallic', tone: 'red' }
          ]
        },
        {
          id: 'eqe-suv',
          name: 'Mercedes-Benz EQE SUV',
          segment: 'Mid-Size Luxury SUV',
          image: 'assets/images/mercedes-eqe-suv.jpg',
          imageAlt: 'Mercedes-Benz EQE SUV preview',
          startingPrice: 'Around ₹1.41 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '~90+ kWh',
          batteryGroup: 'large',
          rangeSummary: '~550 km WLTP',
          variants: [
            { name: 'EQE 500 4MATIC', battery: '~90+ kWh', range: '~550 km WLTP', price: '~₹1.41 crore', notes: '~858 Nm AWD' }
          ],
          specs: [
            { label: 'Claimed Range', value: '~550 km WLTP' },
            { label: 'Torque', value: '~858 Nm (AWD)' }
          ],
          colors: [
            { name: 'Obsidian Black', tone: 'black' },
            { name: 'Alpine Grey', tone: 'grey' },
            { name: 'Opalite White Bright', tone: 'white' },
            { name: 'Emerald Green', tone: 'green' },
            { name: 'Sodalite Blue', tone: 'navy' }
          ]
        }
      ]
    },

    'audi-india': {
      slug: 'audi-india',
      brandKey: 'audi-india',
      defaultTheme: 'light',
      name: 'Audi India',
      evBrand: 'Audi e-tron',
      tagline: 'Vorsprung durch Technik',
      wordmarkPlaceholder: 'AUDI INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/audi-q8-etron.jpg',
      heroCaption: 'Audi Q8 e-tron shown',
      officialUrl: 'https://www.audi.in/',
      evUrl: 'https://www.audi.in/',
      checkedDate: CHECKED,
      shortDescription: 'Audi India’s electric lineup centers on the Q8 e-tron and Q8 Sportback e-tron luxury SUVs alongside the high-performance e-tron GT quattro grand tourer.',
      quickFacts: [
        { value: '2', count: 2, label: 'Core e-tron model families' },
        { value: '93 – 114 kWh', label: 'Battery pack span' },
        { value: '480 – 600 km', label: 'Q8 e-tron WLTP range' },
        { value: '₹1.33 Cr+', label: 'Entry ex-showroom (Q8 e-tron)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'q8-etron',
          name: 'Audi Q8 e-tron & Sportback',
          segment: 'Flagship Electric SUV',
          image: 'assets/images/audi-q8-etron.jpg',
          imageAlt: 'Audi Q8 e-tron electric SUV',
          startingPrice: '₹1.33 crore – ₹1.47 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '95 / 114 kWh',
          batteryGroup: 'large',
          rangeSummary: '480 – 600 km WLTP',
          variants: [
            { name: 'Q8 50 e-tron', battery: '95 kWh', range: 'From 480 km WLTP', price: 'From ₹1.33 crore', notes: '~335 bhp / 664 Nm AWD' },
            { name: 'Q8 55 e-tron / Sportback', battery: '114 kWh', range: 'Up to 600 km WLTP', price: 'Up to ₹1.47 crore', notes: '~402 bhp / 664 Nm AWD' }
          ],
          specs: [
            { label: 'Battery Options', value: '95 kWh / 114 kWh' },
            { label: 'Claimed Range', value: '480 – 600 km WLTP' },
            { label: 'Power / Torque', value: '~335–402 bhp / 664 Nm AWD' }
          ],
          colors: [
            { name: 'Magnet Gray', tone: 'grey' },
            { name: 'Chronos Gray Metallic', tone: 'grey' },
            { name: 'Glacier White Metallic', tone: 'white' },
            { name: 'Mythos Black Metallic', tone: 'black' },
            { name: 'Plasma Blue Metallic', tone: 'blue' },
            { name: 'Soneira Red Metallic', tone: 'red' }
          ]
        },
        {
          id: 'e-tron-gt',
          name: 'Audi e-tron GT',
          segment: 'Electric Grand Tourer',
          image: 'assets/images/audi-etron-gt.jpg',
          imageAlt: 'Audi e-tron GT preview',
          startingPrice: 'From ₹1.72 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '93 kWh',
          batteryGroup: 'large',
          rangeSummary: '388 – 500 km',
          variants: [
            { name: 'e-tron GT quattro', battery: '93 kWh', range: '388–500 km', price: 'From ₹1.72 crore', notes: '~522 bhp; 0–100 ~4.1 s' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '93 kWh' },
            { label: 'Claimed Range', value: '388 – 500 km' },
            { label: 'Power / 0–100', value: '~522 bhp / ~4.1 s (250 km/h top speed)' }
          ],
          colors: [
            { name: 'Tactical Green', tone: 'green' },
            { name: 'Kemora Gray', tone: 'grey' },
            { name: 'Daytona Gray', tone: 'grey' },
            { name: 'Ascari Blue', tone: 'blue' },
            { name: 'Mythos Black', tone: 'black' }
          ]
        }
      ]
    },

    'volvo-india': {
      slug: 'volvo-india',
      brandKey: 'volvo-india',
      defaultTheme: 'light',
      name: 'Volvo Car India',
      evBrand: 'Volvo Pure Electric',
      tagline: 'For Life • Scandinavian EVs',
      wordmarkPlaceholder: 'VOLVO CAR INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/volvo-ex40.jpg',
      heroCaption: 'Volvo EX40 (XC40 Recharge) shown',
      officialUrl: 'https://www.volvocars.com/in',
      evUrl: 'https://www.volvocars.com/in',
      checkedDate: CHECKED,
      shortDescription: 'Volvo Car India builds minimalist Scandinavian electric SUVs in India, spanning the locally assembled EX40 and EC40 coupe SUV alongside the compact EX30.',
      quickFacts: [
        { value: '3', count: 3, label: 'Pure electric models' },
        { value: '69 – 78 kWh', label: 'Battery pack span' },
        { value: '475 – 592 km', label: 'WLTP claimed range span' },
        { value: '₹41.00L+', label: 'Indicated entry price (EX30)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'ex40',
          name: 'Volvo EX40',
          segment: 'Compact Electric SUV',
          image: 'assets/images/volvo-ex40.jpg',
          imageAlt: 'Volvo EX40 electric SUV',
          startingPrice: 'Around ₹49.00 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '69 / 78 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 592 km WLTP',
          variants: [
            { name: 'E60 Plus / Performance', battery: '69–78 kWh', range: 'Up to 592 km WLTP', price: '~₹49.00 lakh', notes: '238 bhp RWD to 400+ bhp AWD' }
          ],
          specs: [
            { label: 'Battery Options', value: '69 kWh / 78 kWh' },
            { label: 'Claimed Range', value: 'Up to 592 km WLTP' },
            { label: 'Power', value: '~238 bhp (Single Motor) / 400+ bhp (AWD)' }
          ],
          colors: [
            { name: 'Sage Green', tone: 'green' },
            { name: 'Onyx Black', tone: 'black' },
            { name: 'Crystal White', tone: 'white' },
            { name: 'Fjord Blue', tone: 'blue' },
            { name: 'Vapour Grey', tone: 'grey' },
            { name: 'Fusion Red', tone: 'red' }
          ]
        },
        {
          id: 'ec40',
          name: 'Volvo EC40',
          segment: 'Electric Coupe SUV',
          image: 'assets/images/volvo-ec40.jpg',
          imageAlt: 'Volvo EC40 coupe SUV preview',
          startingPrice: 'Around ₹59.00 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '78 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 551 km',
          variants: [
            { name: 'Twin Motor AWD', battery: '78 kWh', range: 'Up to 551 km', price: '~₹59.00 lakh', notes: '~402 bhp AWD' }
          ],
          specs: [
            { label: 'Claimed Range', value: 'Up to 551 km' },
            { label: 'Power', value: '~402 bhp AWD' }
          ],
          colors: [
            { name: 'Sage Green', tone: 'green' },
            { name: 'Cloud Blue', tone: 'blue' },
            { name: 'Crystal White', tone: 'white' },
            { name: 'Onyx Black', tone: 'black' }
          ]
        },
        {
          id: 'ex30',
          name: 'Volvo EX30',
          segment: 'Small Electric SUV',
          image: 'assets/images/volvo-ex30.jpg',
          imageAlt: 'Volvo EX30 compact SUV preview',
          startingPrice: '₹41.00 lakh – ₹47.81 lakh (indicated)',
          priceBand: '15-plus',
          batterySummary: 'Up to 69 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 475 km WLTP',
          variants: [
            { name: 'Single / Twin Motor', battery: 'Up to 69 kWh', range: 'Up to 475 km WLTP', price: '₹41.00–47.81 lakh', notes: '268–422 bhp' }
          ],
          specs: [
            { label: 'Battery Options', value: 'LFP & NMC up to 69 kWh' },
            { label: 'Claimed Range', value: 'Up to 475 km WLTP' },
            { label: 'Power', value: '268 bhp (RWD) / 422 bhp (AWD)' }
          ],
          colors: [
            { name: 'Moss Yellow', tone: 'yellow' },
            { name: 'Cloud Blue', tone: 'blue' },
            { name: 'Vapour Grey', tone: 'grey' },
            { name: 'Crystal White', tone: 'white' },
            { name: 'Onyx Black', tone: 'black' }
          ]
        }
      ]
    },

    'porsche-india': {
      slug: 'porsche-india',
      brandKey: 'porsche-india',
      defaultTheme: 'light',
      name: 'Porsche India',
      evBrand: 'Porsche E-Performance',
      tagline: '800-Volt Sports Electric',
      wordmarkPlaceholder: 'PORSCHE INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/porsche-taycan.jpg',
      heroCaption: 'Porsche Taycan sports sedan shown',
      officialUrl: 'https://www.porsche.com/india/',
      evUrl: 'https://www.porsche.com/india/',
      checkedDate: CHECKED,
      shortDescription: 'Porsche India offers 800-volt electric sports cars and SUVs through the updated Taycan line and the all-electric Macan PPE SUV.',
      quickFacts: [
        { value: '2', count: 2, label: '800V EV platforms (Taycan & Macan EV)' },
        { value: '93.4 – 105 kWh', label: 'High-voltage battery packs' },
        { value: '619 – 705 km', label: 'WLTP range span' },
        { value: '₹1.22 Cr+', label: 'Entry ex-showroom (Macan EV)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'taycan',
          name: 'Porsche Taycan',
          segment: 'Electric Sports Sedan',
          image: 'assets/images/porsche-taycan.jpg',
          imageAlt: 'Porsche Taycan electric sports sedan',
          startingPrice: '₹1.79 crore – ₹2.83 crore+ ex-showroom',
          priceBand: '15-plus',
          batterySummary: '93.4 – 105 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 683 – 705 km WLTP',
          variants: [
            { name: 'Taycan / 4S / Turbo', battery: '93.4–105 kWh', range: 'Up to 683–705 km WLTP', price: '₹1.79–2.83 Cr+', notes: '590 to 872+ bhp; 2-speed rear gear' }
          ],
          specs: [
            { label: 'Architecture', value: '800V with 2-speed rear transmission' },
            { label: 'Battery Options', value: 'Up to 93.4 – 105 kWh' },
            { label: 'Claimed Range', value: 'Up to 683 – 705 km WLTP' },
            { label: 'Power', value: '590 bhp (Base/4S) to 872+ bhp (Turbo)' }
          ],
          colors: [
            { name: 'Frozen Blue Metallic', tone: 'blue' },
            { name: 'Gentian Blue Metallic', tone: 'navy' },
            { name: 'Volcano Grey', tone: 'grey' },
            { name: 'Mamba Green', tone: 'green' },
            { name: 'Carrara White Metallic', tone: 'white' },
            { name: 'Cherry Metallic', tone: 'crimson' }
          ]
        },
        {
          id: 'macan-ev',
          name: 'Porsche Macan EV',
          segment: 'Electric Performance SUV',
          image: 'assets/images/porsche-macan-ev.jpg',
          imageAlt: 'Porsche Macan EV preview',
          startingPrice: '₹1.22 crore – ₹1.82 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '100 kWh',
          batteryGroup: 'large',
          rangeSummary: '619 – 624 km WLTP',
          variants: [
            { name: 'Macan (RWD)', battery: '100 kWh', range: 'Up to 624 km WLTP', price: 'From ₹1.22 crore', notes: '402 bhp' },
            { name: 'Macan 4S', battery: '100 kWh', range: '619–624 km WLTP', price: 'TBA', notes: '509 bhp' },
            { name: 'Macan Turbo', battery: '100 kWh', range: '619–624 km WLTP', price: 'Up to ₹1.82 crore', notes: '608 bhp; 270 kW DC (~21 min)' }
          ],
          specs: [
            { label: 'Architecture', value: '800V PPE platform' },
            { label: 'Battery Capacity', value: '100 kWh' },
            { label: 'DC Fast Charging', value: 'Up to 270 kW (10–80% ~21 min)' }
          ],
          colors: [
            { name: 'Copper Ruby Metallic', tone: 'crimson' },
            { name: 'Aventurine Green Metallic', tone: 'green' },
            { name: 'Jet Black Metallic', tone: 'black' },
            { name: 'Dolomite Silver', tone: 'silver' },
            { name: 'Papaya Metallic', tone: 'orange' }
          ]
        }
      ]
    },

    'mini-india': {
      slug: 'mini-india',
      brandKey: 'mini-india',
      defaultTheme: 'light',
      name: 'MINI India',
      evBrand: 'MINI Electric',
      tagline: 'Big Love • Go-Kart EV',
      wordmarkPlaceholder: 'MINI INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/mini-countryman-electric.jpg',
      heroCaption: 'MINI Countryman Electric shown',
      officialUrl: 'https://www.mini.in/',
      evUrl: 'https://www.mini.in/',
      checkedDate: CHECKED,
      shortDescription: 'MINI India pairs compact urban proportions with zero-emission electric drive in the all-new Countryman Electric crossover.',
      quickFacts: [
        { value: '66.4 kWh', label: 'Battery pack capacity' },
        { value: 'Up to 462 km', label: 'WLTP claimed range' },
        { value: '204 – 313 PS', label: 'E / SE All4 output' },
        { value: '₹54.90L – ₹60.70L', label: 'Ex-showroom price range' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'countryman-electric',
          name: 'MINI Countryman Electric',
          segment: 'Compact Electric Crossover',
          image: 'assets/images/mini-countryman-electric.jpg',
          imageAlt: 'MINI Countryman Electric crossover',
          startingPrice: '₹54.90 lakh – ₹60.70 lakh ex-showroom',
          priceBand: '15-plus',
          batterySummary: '66.4 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 462 km WLTP',
          variants: [
            { name: 'Countryman E / Favoured', battery: '66.4 kWh', range: 'Up to 462 km WLTP', price: 'From ₹54.90 lakh', notes: '204 PS; 0–100 in 8.6 s' },
            { name: 'Countryman SE All4', battery: '66.4 kWh', range: 'TBA', price: 'Up to ₹60.70 lakh', notes: '313 PS AWD' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '66.4 kWh' },
            { label: 'Claimed Range', value: 'Up to 462 km WLTP' },
            { label: 'Power', value: '204 PS (E) to 313 PS (SE All4)' }
          ],
          colors: [
            { name: 'Smokey Green', tone: 'green' },
            { name: 'British Racing Green', tone: 'green' },
            { name: 'Slate Blue', tone: 'blue' },
            { name: 'Midnight Black', tone: 'black' },
            { name: 'Nanuq White', tone: 'white' },
            { name: 'Chilli Red', tone: 'red' }
          ]
        }
      ]
    },

    'jaguar-india': {
      slug: 'jaguar-india',
      brandKey: 'jaguar-india',
      defaultTheme: 'dark',
      name: 'Jaguar India',
      evBrand: 'Jaguar Electric',
      tagline: 'Performance All-Electric SUV',
      wordmarkPlaceholder: 'JAGUAR INDIA (Wordmark Placeholder)',
      heroImage: 'assets/images/jaguar-ipace.jpg',
      heroCaption: 'Jaguar I-PACE electric SUV shown',
      officialUrl: 'https://www.jaguar.in/',
      evUrl: 'https://www.jaguar.in/',
      checkedDate: CHECKED,
      shortDescription: 'Jaguar Land Rover India introduced Jaguar’s all-electric performance SUV, the I-PACE, equipped with dual permanent magnet motors and a 90 kWh battery.',
      quickFacts: [
        { value: '90 kWh', label: 'Battery capacity' },
        { value: 'Up to 470 km', label: 'WLTP/NEDC claimed range' },
        { value: '394 bhp / 696 Nm', label: 'Dual-motor AWD output' },
        { value: '4.8 s', label: '0–100 km/h sprint' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'i-pace',
          name: 'Jaguar I-PACE',
          segment: 'Luxury Performance SUV',
          image: 'assets/images/jaguar-ipace.jpg',
          imageAlt: 'Jaguar I-PACE electric SUV',
          startingPrice: '₹1.06 crore – ₹1.26 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '90 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 470 km WLTP/NEDC',
          note: 'Check current new/remaining dealer stock availability.',
          variants: [
            { name: 'I-PACE AWD', battery: '90 kWh', range: 'Up to 470 km WLTP/NEDC', price: '₹1.06–1.26 crore', notes: '394 bhp / 696 Nm; 0–100 in 4.8 s' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '90 kWh' },
            { label: 'Claimed Range', value: 'Up to 470 km WLTP/NEDC' },
            { label: 'Power / Torque', value: '394 bhp / 696 Nm (Dual-motor AWD)' },
            { label: '0–100 km/h', value: '4.8 s' }
          ],
          colors: [
            { name: 'Firenze Red', tone: 'red' },
            { name: 'Santorini Black', tone: 'black' },
            { name: 'Eiger Grey', tone: 'grey' },
            { name: 'Portofino Blue', tone: 'blue' },
            { name: 'Hakuba Silver', tone: 'silver' },
            { name: 'Ostuni Pearl White', tone: 'white' }
          ]
        }
      ]
    },

    'rolls-royce': {
      slug: 'rolls-royce',
      brandKey: 'rolls-royce',
      defaultTheme: 'dark',
      name: 'Rolls-Royce',
      evBrand: 'Rolls-Royce Spectre',
      tagline: 'Ultra-Luxury Electric Super Coupé',
      wordmarkPlaceholder: 'ROLLS-ROYCE MOTOR CARS (Wordmark Placeholder)',
      heroImage: 'assets/images/rolls-royce-spectre.jpg',
      heroCaption: 'Rolls-Royce Spectre shown',
      officialUrl: 'https://www.rolls-roycemotorcars.com/',
      evUrl: 'https://www.rolls-roycemotorcars.com/',
      checkedDate: CHECKED,
      shortDescription: 'Rolls-Royce Motor Cars serves Indian clients through New Delhi and Mumbai showrooms with the all-electric Spectre super coupé built on the Architecture of Luxury.',
      quickFacts: [
        { value: '102 kWh', label: 'Battery pack capacity' },
        { value: 'Up to 530 km', label: 'WLTP claimed range' },
        { value: '576 – 650 bhp', label: 'Standard / Black Badge output' },
        { value: 'From ₹7.50 Cr', label: 'Ex-showroom India starting price' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'spectre',
          name: 'Rolls-Royce Spectre',
          segment: 'Ultra-Luxury Super Coupé',
          image: 'assets/images/rolls-royce-spectre.jpg',
          imageAlt: 'Rolls-Royce Spectre electric super coupe',
          startingPrice: 'From ₹7.50 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '102 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 530 km WLTP',
          variants: [
            { name: 'Spectre', battery: '102 kWh', range: 'Up to 530 km WLTP', price: 'From ₹7.50 crore', notes: '576 bhp / 1,015 Nm; 0–100 in 4.5 s' },
            { name: 'Black Badge Spectre', battery: '102 kWh', range: 'TBA', price: 'Higher bespoke pricing', notes: 'Up to 650 bhp' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '102 kWh' },
            { label: 'Claimed Range', value: 'Up to 530 km WLTP' },
            { label: 'Power / Torque', value: '576–650 bhp / 1,015 Nm' },
            { label: '0–100 km/h', value: '4.5 s' }
          ],
          colors: [
            { name: 'Jubilee Silver', tone: 'silver' },
            { name: 'Belladonna Purple', tone: 'purple' },
            { name: 'Dark Emerald', tone: 'green' },
            { name: 'English White', tone: 'white' },
            { name: 'Black Diamond', tone: 'black' },
            { name: 'Scala Red', tone: 'crimson' },
            { name: 'Midnight Sapphire', tone: 'navy' }
          ]
        }
      ]
    },

    'lotus-cars': {
      slug: 'lotus-cars',
      brandKey: 'lotus-cars',
      defaultTheme: 'dark',
      name: 'Lotus Cars',
      evBrand: 'Lotus Hyper-EVs',
      tagline: 'For The Drivers',
      wordmarkPlaceholder: 'LOTUS CARS (Wordmark Placeholder)',
      heroImage: 'assets/images/lotus-eletre.jpg',
      heroCaption: 'Lotus Eletre Hyper-SUV shown',
      officialUrl: 'https://www.lotuscars.com/',
      evUrl: 'https://www.lotuscars.com/',
      checkedDate: CHECKED,
      shortDescription: 'Lotus Cars retails its 800-volt electric lineup in India—the Eletre Hyper-SUV and Emeya Hyper-GT—through authorized retail partners.',
      quickFacts: [
        { value: '2', count: 2, label: '800V Hyper-EVs in India' },
        { value: '102 – 112 kWh', label: 'Battery capacities' },
        { value: '500 – 610 km', label: 'Claimed WLTP range span' },
        { value: '2.8 s', label: '0–100 km/h (Emeya R)' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'eletre',
          name: 'Lotus Eletre',
          segment: 'Hyper-SUV',
          image: 'assets/images/lotus-eletre.jpg',
          imageAlt: 'Lotus Eletre electric Hyper-SUV',
          startingPrice: '₹2.55 crore – ₹2.99 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '112 kWh',
          batteryGroup: 'large',
          rangeSummary: '500 – 600 km',
          variants: [
            { name: 'Eletre / S / R', battery: '112 kWh', range: '500–600 km', price: '₹2.55–2.99 crore', notes: 'Up to 603+ bhp; 800V charging' }
          ],
          specs: [
            { label: 'Architecture', value: '800V charging architecture' },
            { label: 'Battery Capacity', value: '112 kWh' },
            { label: 'Claimed Range', value: '500 – 600 km' }
          ],
          colors: [
            { name: 'Stellar Black', tone: 'black' },
            { name: 'Galloway Green', tone: 'green' },
            { name: 'Kaimu Grey', tone: 'grey' },
            { name: 'Solar Yellow', tone: 'yellow' },
            { name: 'Blossom Grey', tone: 'silver' }
          ]
        },
        {
          id: 'emeya',
          name: 'Lotus Emeya',
          segment: 'Hyper-GT',
          image: 'assets/images/lotus-emeya.jpg',
          imageAlt: 'Lotus Emeya Hyper-GT preview',
          startingPrice: 'From ₹2.34 crore ex-showroom',
          priceBand: '15-plus',
          batterySummary: '102 kWh',
          batteryGroup: 'large',
          rangeSummary: 'Up to 610 km WLTP',
          variants: [
            { name: 'Emeya Base GT / R', battery: '102 kWh', range: 'Up to 610 km WLTP', price: 'From ₹2.34 crore', notes: '600 hp to 905 hp (R); 0–100 in 2.8 s' }
          ],
          specs: [
            { label: 'Battery Capacity', value: '102 kWh' },
            { label: 'Claimed Range', value: 'Up to 610 km WLTP' },
            { label: 'Power / 0–100', value: '600–905 hp AWD / 2.8 s (Emeya R)' }
          ],
          colors: [
            { name: 'Stellar Black', tone: 'black' },
            { name: 'Fireglow Orange', tone: 'orange' },
            { name: 'Kaimu Grey', tone: 'grey' },
            { name: 'Akoya White', tone: 'white' },
            { name: 'Solar Yellow', tone: 'yellow' }
          ]
        }
      ]
    },

    'vayve-mobility': {
      slug: 'vayve-mobility',
      brandKey: 'vayve-mobility',
      defaultTheme: 'light',
      name: 'Vayve Mobility',
      evBrand: 'Vayve Eva',
      tagline: 'Solar Urban Electric Mobility',
      wordmarkPlaceholder: 'VAYVE MOBILITY (Wordmark Placeholder)',
      heroImage: 'assets/images/vayve-eva.jpg',
      heroCaption: 'Vayve Eva compact solar urban EV',
      officialUrl: 'https://vayvemobility.com/',
      evUrl: 'https://vayvemobility.com/',
      checkedDate: CHECKED,
      shortDescription: 'Vayve Mobility develops the Eva, an India-designed compact 3-seater solar-assisted electric city pod engineered for daily urban commutes.',
      quickFacts: [
        { value: '9 / 12.6 / 18 kWh', label: 'Battery pack options' },
        { value: '125 – 250 km', label: 'Per-charge range (+10 km/day solar roof)' },
        { value: '70 km/h', label: 'Top speed' },
        { value: '₹3.25L – ₹5.99L', label: 'Ex-showroom price range' }
      ],
      disclaimer: DISCLAIMER,
      models: [
        {
          id: 'eva',
          name: 'Vayve Eva',
          segment: 'Solar Urban EV / Quadricycle',
          image: 'assets/images/vayve-eva.jpg',
          imageAlt: 'Vayve Eva solar electric urban car',
          startingPrice: '₹3.25 lakh – ₹5.99 lakh ex-showroom',
          priceBand: 'under-15',
          batterySummary: '9 / 12.6 / 18 kWh',
          batteryGroup: 'small',
          rangeSummary: '125 – 250 km (+10 km/day solar roof)',
          variants: [
            { name: '9 kWh / 12.6 kWh / 18 kWh', battery: '9 / 12.6 / 18 kWh', range: '125–250 km', price: '₹3.25–5.99 lakh', notes: '16 kW (20.11 bhp) / 40 Nm; 3 seats' }
          ],
          specs: [
            { label: 'Battery Options', value: '9 kWh, 12.6 kWh, and 18 kWh' },
            { label: 'Claimed Range', value: '125 – 250 km (+up to 10 km/day solar roof)' },
            { label: 'Motor / Torque', value: '16 kW (20.11 bhp) / 40 Nm' },
            { label: 'Seating / Top Speed', value: '3 seats / 70 km/h' }
          ],
          colors: [
            { name: 'Sizzling Ruby', tone: 'crimson' },
            { name: 'Platinum Drift', tone: 'silver' },
            { name: 'Luminous White', tone: 'white' },
            { name: 'Charcoal Grey', tone: 'grey' },
            { name: 'Blush Rose', tone: 'rose' },
            { name: 'Azure Horizon', tone: 'blue' }
          ]
        }
      ]
    }
  };
})(window);
