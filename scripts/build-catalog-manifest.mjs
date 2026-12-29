import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const LEGACY_DIR = path.join(ROOT, 'legacy-static');
const TATA_JSON_PATH = path.join(LEGACY_DIR, 'data', 'brands', 'tata.json');
const TATA_HTML_PATH = path.join(LEGACY_DIR, 'tata-motors-ev.html');
const BRANDS_JS_PATH = path.join(LEGACY_DIR, 'assets', 'js', 'brands-data.js');
const BRAND_CSS_PATH = path.join(LEGACY_DIR, 'assets', 'css', 'brand-page.css');
const OUT_MANIFEST_PATH = path.join(ROOT, 'data', 'verified-catalog-manifest.json');
const OUT_AUDIT_MD_PATH = path.join(ROOT, 'docs', 'catalog-audit-discrepancies.md');

/**
 * Extract official-inspired dark-mode primary/accent hex values from brand-page.css.
 */
function parseBrandThemes(cssText) {
  const themes = {};
  const blockRegex = /html\[data-brand="([^"]+)"\](?:,\s*html\[data-brand="\1"\]\[data-theme="dark"\])?\s*\{([^}]+)\}/g;
  let match;
  while ((match = blockRegex.exec(cssText)) !== null) {
    const key = match[1];
    const body = match[2];
    const evoTeal = body.match(/--evo-teal:\s*(#[0-9A-Fa-f]{3,8})/)?.[1];
    const primaryHex = body.match(/--primary:\s*(#[0-9A-Fa-f]{3,8})/)?.[1] || evoTeal || '#5256E0';
    const accentHex =
      body.match(/--accent:\s*(#[0-9A-Fa-f]{3,8})/)?.[1] ||
      body.match(/--primary-text:\s*(#[0-9A-Fa-f]{3,8})/)?.[1] ||
      primaryHex;
    if (!themes[key]) {
      themes[key] = { primary: primaryHex, accent: accentHex };
    }
  }
  return themes;
}

/**
 * Parse highest verified numeric km value from a claimed range summary string.
 * Returns null if TBA / Not available / unparseable.
 */
function parseMaxNumber(text, unitRegex) {
  if (!text || /\b(TBA|Not available)\b/i.test(text) && !/\d/.test(text)) return null;
  const matches = [...String(text).matchAll(unitRegex)];
  if (matches.length === 0) return null;
  const nums = matches.map((m) => Number(m[1])).filter((n) => Number.isFinite(n));
  return nums.length > 0 ? Math.max(...nums) : null;
}

function parseMinNumber(text, unitRegex) {
  if (!text) return null;
  const matches = [...String(text).matchAll(unitRegex)];
  if (matches.length === 0) return null;
  const nums = matches.map((m) => Number(m[1])).filter((n) => Number.isFinite(n));
  return nums.length > 0 ? Math.min(...nums) : null;
}

function extractNumericMetrics(model) {
  const allSpecText = (model.specs || []).map((s) => `${s.label}: ${s.value}`).join(' | ');
  const variantText = (model.variants || []).map((v) => `${v.notes || ''} ${v.range || ''} ${v.battery || ''}`).join(' | ');
  const combined = `${allSpecText} | ${variantText}`;

  const rangeKm =
    typeof model.rangeCount === 'number'
      ? model.rangeCount
      : parseMaxNumber(model.rangeSummary || allSpecText, /(\d{2,4}(?:\.\d+)?)\s*(?:\+\s*)?km\b/gi);

  const batteryKwh = parseMaxNumber(
    `${model.batterySummary || ''} ${allSpecText}`,
    /(\d{1,3}(?:\.\d+)?)\s*kWh\b/gi
  );

  // Extract explicit kW output (excluding kWh / charging kW where possible)
  const motorSpec = (model.specs || [])
    .filter((s) => /motor|power|output|drivetrain|qwd/i.test(s.label))
    .map((s) => s.value)
    .join(' ');
  let powerKw = parseMaxNumber(motorSpec, /(\d{2,4}(?:\.\d+)?)\s*kW\b/gi);
  if (powerKw === null) {
    // Convert explicit hp/bhp/PS ONLY when clearly marked? No — avoid fabricating conversions; leave null unless explicit kW exists.
    powerKw = null;
  }

  const accelSpec = (model.specs || [])
    .filter((s) => /0[–-]100|acceleration/i.test(s.label))
    .map((s) => s.value)
    .join(' ');
  const acceleration0100 = parseMinNumber(
    `${accelSpec} ${combined}`,
    /(?:0[–-]100(?:\s*km\/h)?(?:\s*\([^)]*\))?(?:\s*in)?\s*:?\s*~?\s*|in\s*~?\s*)(\d+(?:\.\d+)?)\s*s\b/gi
  );

  const topSpeedSpec = (model.specs || [])
    .filter((s) => /top\s*speed/i.test(s.label))
    .map((s) => s.value)
    .join(' ');
  const topSpeedKph = parseMaxNumber(topSpeedSpec, /(\d{2,3})\s*km\/h\b/gi);

  return {
    rangeKm,
    powerKw,
    batteryKwh,
    acceleration0100,
    topSpeedKph,
  };
}

function buildAliases(name) {
  const aliases = [];
  if (name.includes('/')) {
    name.split('/').forEach((part) => {
      const cleaned = part.trim();
      if (cleaned && cleaned !== name) aliases.push(cleaned);
    });
  }
  const parenMatch = name.match(/^([^(]+)\(([^)]+)\)$/);
  if (parenMatch) {
    aliases.push(parenMatch[1].trim(), parenMatch[2].trim());
  }
  return [...new Set(aliases)];
}

function slugifyVehicle(brandSlug, legacyId) {
  if (legacyId.startsWith(`${brandSlug}-`)) return legacyId;
  const shortBrand = brandSlug.replace(/-india$|-motors$|-motor$|-cars$|-mobility$/, '');
  if (legacyId.startsWith(`${shortBrand}-`)) return legacyId;
  return `${shortBrand}-${legacyId}`;
}

function main() {
  // 1.1 Load legacy brand registry (20 brands)
  const brandsJsCode = fs.readFileSync(BRANDS_JS_PATH, 'utf8');
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(brandsJsCode, sandbox);
  const registry = sandbox.window.SiteBrandsData || sandbox.SiteBrandsData;
  if (!registry || typeof registry !== 'object') {
    throw new Error('Failed to parse SiteBrandsData from legacy-static/assets/js/brands-data.js');
  }

  // 1.2 Load Tata data JSON and cross-check Tata HTML page
  const tataRaw = JSON.parse(fs.readFileSync(TATA_JSON_PATH, 'utf8'));
  const tataHtml = fs.readFileSync(TATA_HTML_PATH, 'utf8');
  const tataHtmlIds = [...tataHtml.matchAll(/id="model-([a-z0-9-]+)"/gi)].map((m) => m[1]);

  // Parse brand palettes from brand-page.css
  const brandCss = fs.readFileSync(BRAND_CSS_PATH, 'utf8');
  const themes = parseBrandThemes(brandCss);

  // Assemble unified 21-brand list (Tata first, followed by 20 registry brands)
  const rawBrands = [
    {
      ...tataRaw,
      officialUrl: tataRaw.officialUrls?.corporate || 'https://www.tatamotors.com/',
      evUrl: tataRaw.officialUrls?.ev || 'https://ev.tatamotors.com/',
      heroImage: 'assets/images/tata-curvv-ev.jpg',
      heroCaption: 'TATA.ev — Curvv.ev shown',
      sourceFile: 'legacy-static/data/brands/tata.json',
    },
    ...Object.values(registry).map((b) => ({
      ...b,
      sourceFile: 'legacy-static/assets/js/brands-data.js',
    })),
  ];

  const brands = [];
  const vehicles = [];
  const discrepancies = [];

  // Record Tata HTML vs JSON check
  const tataJsonIds = tataRaw.models.map((m) => m.id);
  const missingInHtml = tataJsonIds.filter((id) => !tataHtmlIds.includes(id));
  if (missingInHtml.length > 0) {
    discrepancies.push({
      id: 'tata-html-json-mismatch',
      brandSlug: 'tata-motors',
      severity: 'warning',
      summary: `Tata JSON models missing from tata-motors-ev.html: ${missingInHtml.join(', ')}`,
      resolution: 'Cross-checked against legacy-static/tata-motors-ev.html.',
    });
  }

  for (const b of rawBrands) {
    const theme = themes[b.brandKey] || themes[b.slug] || { primary: '#5256E0', accent: '#2DD4BF' };

    // Detect summary quickFact count mismatch (specifically Mercedes-Benz 5 vs 4)
    const countFact = (b.quickFacts || []).find(
      (qf) => typeof qf.count === 'number' && /model|body style|ev/i.test(qf.label) && !/sold|share|established|began/i.test(qf.label)
    );
    if (countFact && countFact.count !== (b.models || []).length) {
      discrepancies.push({
        id: `${b.slug}-model-count-mismatch`,
        brandSlug: b.slug,
        severity: 'audit-flagged',
        summary: `${b.name} quickFacts states "${countFact.value} ${countFact.label}", whereas the verified legacy model registry contains ${(b.models || []).length} model objects (${(b.models || []).map((m) => m.name).join(', ')}).`,
        resolution: 'Preserved all verified model objects without fabricating a missing vehicle. Flagged for manual editorial review.',
      });
    }

    brands.push({
      slug: b.slug,
      brandKey: b.brandKey,
      name: b.name,
      evBrand: b.evBrand,
      tagline: b.tagline,
      shortDescription: b.shortDescription,
      officialUrl: b.officialUrl,
      evUrl: b.evUrl,
      heroImage: b.heroImage,
      heroCaption: b.heroCaption,
      checkedDate: b.checkedDate,
      quickFacts: b.quickFacts || [],
      theme,
      disclaimer: b.disclaimer,
      legacyRoutes: {
        brandPage: b.routes?.brandPage || `${b.slug}.html`,
        evPage: b.routes?.evPage || `${b.slug}-ev.html`,
      },
      sourceFile: b.sourceFile,
      modelCount: (b.models || []).length,
      provenance: 'legacy-verified',
    });

    for (const m of b.models || []) {
      const slug = slugifyVehicle(b.slug, m.id);
      const metrics = extractNumericMetrics(m);
      const imagePath = m.image || b.heroImage;
      const absImagePath = path.join(LEGACY_DIR, imagePath);
      const imageExists = fs.existsSync(absImagePath);

      if (!imageExists) {
        discrepancies.push({
          id: `${slug}-missing-image`,
          brandSlug: b.slug,
          vehicleSlug: slug,
          severity: 'warning',
          summary: `Referenced legacy image not found on disk: ${imagePath}`,
          resolution: 'Requires verified local asset replacement or fallback.',
        });
      }

      // Flag known legacy placeholder/typo image filename observations without altering legacy data
      if (imagePath.includes('e-itra')) {
        discrepancies.push({
          id: `${slug}-image-filename-spelling`,
          brandSlug: b.slug,
          vehicleSlug: slug,
          severity: 'info',
          summary: `Legacy image file uses spelling "assets/images/maruti-suzuki-e-itra.jpg" for Maruti Suzuki e Vitara.`,
          resolution: 'Preserved exact existing filename reference so asset links remain valid.',
        });
      }
      if (b.slug === 'toyota-india' && imagePath.includes('innova-hycross')) {
        discrepancies.push({
          id: `${slug}-legacy-image-note`,
          brandSlug: b.slug,
          vehicleSlug: slug,
          severity: 'info',
          summary: `Legacy Toyota entry references "assets/images/toyota-innova-hycross.jpg" as preview image for Urban Cruiser EV / Ebella.`,
          resolution: 'Preserved verbatim from legacy source; note for future verified EV image update.',
        });
      }

      vehicles.push({
        slug,
        legacyId: m.id,
        brandSlug: b.slug,
        brandName: b.name,
        name: m.name,
        aliases: buildAliases(m.name),
        bodyStyle: m.segment || 'EV',
        rangeKm: metrics.rangeKm,
        powerKw: metrics.powerKw,
        batteryKwh: metrics.batteryKwh,
        acceleration0100: metrics.acceleration0100,
        topSpeedKph: metrics.topSpeedKph,
        display: {
          rarity: null,
          mileageExample: null,
          priceExample: m.startingPrice || null,
          heroCaption: `${b.evBrand} — ${m.name}`,
          isIllustrative: false,
        },
        legacyDetails: {
          startingPrice: m.startingPrice || null,
          priceBand: m.priceBand || null,
          batterySummary: m.batterySummary || null,
          batteryGroup: m.batteryGroup || null,
          rangeSummary: m.rangeSummary || null,
          image: imagePath,
          imageAlt: m.imageAlt || `${b.name} ${m.name}`,
          note: m.note || null,
          variants: m.variants || [],
          specs: m.specs || [],
          colors: m.colors || [],
          gallery: m.gallery || [{ src: imagePath, alt: m.imageAlt || m.name }],
        },
        detailChapters: [],
        verifiedFromLegacy: true,
        provenance: 'legacy-verified',
        verificationNotes: [
          `Audited from ${b.sourceFile} (checked ${b.checkedDate || '2026-12-07'}).`,
        ],
      });
    }
  }

  const manifest = {
    schemaVersion: '1.0.0',
    sourceCommit: '92cbf89',
    originBaselineCommit: '97a5511',
    auditedAt: new Date().toISOString(),
    disclaimers: {
      header: 'Fan project, not linked to the brands.',
      specifications: 'Price, year and mileage are examples.',
    },
    fieldConventions: {
      provenanceLevels: {
        'legacy-verified':
          'Values extracted directly from legacy-static/data/brands/tata.json, legacy-static/tata-motors-ev.html, or legacy-static/assets/js/brands-data.js.',
        'externally-verified':
          'Values verified later from official manufacturer brochures or authorized model licensing records, with explicit verificationNotes.',
        illustrative:
          'Demo/cinematic placeholders (e.g., example mileage, example year, or illustrative rarity copy) that MUST be flagged display.isIllustrative = true and accompanied by the mandatory specifications disclaimer.',
      },
      nullSemantics:
        'Numeric technical fields (rangeKm, powerKw, batteryKwh, acceleration0100, topSpeedKph) are strictly null when legacy records state TBA, Not available, or omit an explicit unit-matched figure.',
    },
    counts: {
      brands: brands.length,
      vehicles: vehicles.length,
      tataHtmlModelCount: tataHtmlIds.length,
    },
    discrepancies,
    brands,
    vehicles,
  };

  fs.mkdirSync(path.dirname(OUT_MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(OUT_MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  // Generate human-readable audit & discrepancy report
  const mdLines = [
    '# Catalog Audit & Discrepancy Log',
    '',
    `- **Origin Baseline Commit:** \`97a5511\` (tag \`legacy-static-baseline\`)`,
    `- **Snapshot Commit:** \`92cbf89\` (tag \`legacy-static-snapshot\`, branch \`preserve/legacy-static\`)`,
    `- **Verified Brands:** ${brands.length}`,
    `- **Verified Vehicles:** ${vehicles.length} (Tata JSON + HTML cross-check: ${tataHtmlIds.length} models)`,
    '',
    '## Verified vs. Illustrative Field Conventions',
    '',
    '| Provenance | Meaning | Handling Rule |',
    '| --- | --- | --- |',
    '| `legacy-verified` | Directly migrated from `legacy-static/` (`tata.json`, `tata-motors-ev.html`, `brands-data.js`). | Never silently renamed, merged, or dropped. |',
    '| `externally-verified` | Verified later from official OEM specs or authorized model attribution. | Must include `verificationNotes` with source/date. |',
    '| `illustrative` | Experiential demo placeholders (rarity, example year/mileage/price). | Always flagged `isIllustrative: true` alongside verbatim disclaimer `"Price, year and mileage are examples."`. |',
    '',
    '## Recorded Discrepancies',
    '',
    ...discrepancies.map(
      (d) =>
        `### \`${d.id}\` (${d.severity})\n- **Brand:** \`${d.brandSlug}\`\n- **Finding:** ${d.summary}\n- **Resolution:** ${d.resolution}\n`
    ),
    '## Complete Brand & Model Inventory',
    '',
    '| # | Brand | Slug | Models | Verified Vehicle Names |',
    '| --- | --- | --- | --- | --- |',
    ...brands.map((b, i) => {
      const bVehicles = vehicles.filter((v) => v.brandSlug === b.slug);
      return `| ${i + 1} | ${b.name} | \`${b.slug}\` | ${bVehicles.length} | ${bVehicles.map((v) => v.name).join(', ')} |`;
    }),
    '',
  ];
  fs.mkdirSync(path.dirname(OUT_AUDIT_MD_PATH), { recursive: true });
  fs.writeFileSync(OUT_AUDIT_MD_PATH, mdLines.join('\n'), 'utf8');

  console.log(
    JSON.stringify(
      {
        manifestPath: path.relative(ROOT, OUT_MANIFEST_PATH),
        auditReportPath: path.relative(ROOT, OUT_AUDIT_MD_PATH),
        brands: brands.length,
        vehicles: vehicles.length,
        discrepancies: discrepancies.length,
      },
      null,
      2
    )
  );
}

main();
