// Pure client-side search/filter logic for the Services page.
// No React, no side effects — imported by ServicesClient.tsx.

import type { CategoryData, SubcategoryData } from "./getServicesServer";

/**
 * Layperson terms grouped with their clinical counterparts so that searching
 * e.g. "pimples" or "dark spots" surfaces cards whose text only mentions
 * "acne" or "melasma"/"pigmentation".
 */
const CONCERN_SYNONYM_GROUPS: string[][] = [
  ["acne", "pimple", "pimples", "breakout", "breakouts", "zit", "zits", "blemish", "blemishes", "comedone", "blackhead", "blackheads", "whitehead"],
  ["melasma", "dark spot", "dark spots", "hyperpigmentation", "pigmentation", "discoloration", "uneven skin tone", "sun spot", "sun spots"],
  ["botox", "botulinum", "botulinum toxin", "anti-wrinkle injection", "anti wrinkle injection", "wrinkle relaxer"],
  ["wart", "warts", "mole", "moles", "skin tag", "skin tags", "growth", "growth removal", "cyst", "cysts"],
  ["laser hair removal", "hair removal", "diode", "diode laser", "permanent hair reduction", "unwanted hair"],
  ["wrinkle", "wrinkles", "fine lines", "fine line", "anti-aging", "anti aging", "antiageing", "laxity", "sagging", "skin tightening", "firming"],
  ["whitening", "whitening injection", "brightening", "glow", "gluta", "glutathione", "radiance"],
  ["facial", "facials", "hydrafacial", "clean facial", "deep cleansing"],
  ["hair loss", "hairfall", "hair fall", "alopecia", "thinning hair", "prp", "hair growth"],
  ["scar", "scars", "scarring", "keloid", "stretch mark", "stretch marks", "acne scar", "acne scars"],
  ["double chin", "sagging jowl", "jowls", "face slimming", "v lift", "v-lift", "contouring"],
  ["dandruff", "seborrheic", "seborrhoeic", "flaky scalp", "scalp"],
  ["eczema", "dermatitis", "atopic", "psoriasis", "rash", "rashes", "hives", "urticaria"],
  ["fungal", "fungal infection", "ringworm", "tinea", "athlete's foot", "yeast"],
  ["allergy", "allergies", "patch test", "patch testing", "skin test"],
  ["std", "sti", "sexually transmitted"],
  ["mole mapping", "skin check", "skin cancer", "skin screening", "dermatoscopy", "dermoscopy"],
  ["underarm", "underarms", "axilla", "armpit", "bikini", "brazilian", "ingrown", "ingrown hair", "chicken skin", "keratosis pilaris"],
  ["nail", "nails", "onychomycosis", "nail fungus", "manicure", "pedicure", "nail care"],
  ["vulvar", "vaginal", "intimate", "intimate lightening", "genital", "penile"],
];

/**
 * Expand a raw query into all terms that should be matched: the query itself
 * (and its bare tokens) plus every synonym from any group the query touches.
 */
export function expandQuery(q: string): string[] {
  const normalized = q.toLowerCase().trim();
  if (!normalized) return [];

  const tokens = normalized
    .split(/[^a-z0-9']+/)
    .map((t) => t.replace(/'s$/, ""))
    .filter(Boolean);
  const candidates = new Set<string>([normalized, ...tokens, ...tokens.map((t) => t.replace(/s$/, ""))]);

  const terms = new Set<string>([normalized]);
  for (const group of CONCERN_SYNONYM_GROUPS) {
    const touched = group.some((g) => candidates.has(g));
    if (touched) group.forEach((g) => terms.add(g));
  }
  return [...terms];
}

/** Everything textual a subcategory can be matched against, lowercased. */
function subcategoryHaystack(cat: CategoryData, sub: SubcategoryData): string {
  const parts: string[] = [cat.name, cat.slug, sub.title, sub.description ?? "", sub.badgeText ?? ""];
  for (const svc of sub.services) {
    parts.push(
      svc.name ?? "",
      svc.desc ?? "",
      svc.description ?? "",
      svc.note ?? "",
      svc.priceText ?? ""
    );
  }
  return parts.join(" \n ").toLowerCase();
}

/**
 * Filter categories: first by selected category slug, then by search query.
 * Subcategory objects (and their full `services` arrays) are passed through
 * unmutated so the treatment detail sheet keeps showing every treatment.
 */
export function filterCategories(
  categories: CategoryData[],
  activeCategorySlug: string | null,
  searchQuery: string
): CategoryData[] {
  let scope = categories;
  if (activeCategorySlug) {
    const match = categories.find((c) => c.slug === activeCategorySlug);
    if (!match) return [];
    scope = [match];
  }

  const q = searchQuery.toLowerCase().trim();
  if (!q) return scope;

  const terms = expandQuery(searchQuery);
  const result: CategoryData[] = [];
  for (const cat of scope) {
    const matchingSubs = cat.subcategories.filter((sub) => {
      const haystack = subcategoryHaystack(cat, sub);
      return terms.some((t) => haystack.includes(t));
    });
    if (matchingSubs.length > 0) {
      result.push({ ...cat, subcategories: matchingSubs });
    }
  }
  return result;
}
