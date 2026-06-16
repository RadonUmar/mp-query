"""
15-20 natural language materials science queries with ground truth counts.

Each entry probes one or more of the real Materials Project API quirks that
make agent retrieval unreliable without a deterministic tool:

  chemsys_exact_match     - chemsys='Li-Fe-O' vs elements=['Li','Fe','O'] give very different counts
  elements_vs_chemsys     - elements filter includes superset compounds; chemsys does not
  formula_exact           - formula='Fe2O3' vs chemsys='Fe-O' are entirely different
  range_query_syntax      - mp-api uses tuple (min, max); raw REST uses field_min/field_max
  deprecated_filter       - omitting deprecated=False silently inflates counts
  is_stable_vs_ehull      - is_stable=True (on hull) vs energy_above_hull<0.05 (metastable)
  metastable_threshold    - 0.05 eV/atom threshold differs from 0.01 or 0.1
  nsites_field_naming     - correct field is 'nsites', NOT 'num_sites'
  nelements_field_naming  - correct field is 'nelements', NOT 'num_elements'
  pagination              - mp-api handles all pages; raw REST truncates at default page size
  crystal_system_filter   - must use CrystalSystem enum or correctly-capitalised string
  multi_filter_combo      - agents accumulate errors across multiple simultaneous filters

Ground truth is populated by running verify_ground_truth.py against the live API.
"""

BENCHMARK = [
    # ── 1. CHEMSYS exact match + is_stable ──────────────────────────────────
    {
        "id": 1,
        "query": (
            "How many thermodynamically stable materials (on the convex hull) "
            "exist in the Li-Fe-O chemical system?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["chemsys_exact_match", "is_stable_vs_ehull"],
        "notes": (
            "chemsys='Fe-Li-O' (alphabetical) returns ONLY Li-Fe-O ternaries. "
            "elements=['Li','Fe','O'] would also return Li-Fe quaternaries, etc. "
            "is_stable=True (on hull) != energy_above_hull<0.05 (metastable)."
        ),
        "correct_filters": {
            "chemsys": "Li-Fe-O",
            "stability": "on_hull",
            "exclude_deprecated": True,
        },
    },

    # ── 2. ELEMENTS contains + band_gap range + deprecated ──────────────────
    {
        "id": 2,
        "query": (
            "How many oxide materials containing lithium have a band gap "
            "between 1.5 and 3.0 eV? Exclude deprecated entries."
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["elements_vs_chemsys", "range_query_syntax", "deprecated_filter"],
        "notes": (
            "contains_elements=['Li','O'] — 'oxide containing Li' means both must be "
            "present but other elements are allowed. chemsys would be wrong here. "
            "band_gap uses tuple (1.5, 3.0), not separate params."
        ),
        "correct_filters": {
            "contains_elements": ["Li", "O"],
            "band_gap_min": 1.5,
            "band_gap_max": 3.0,
            "exclude_deprecated": True,
        },
    },

    # ── 3. FORMULA exact stoichiometry ───────────────────────────────────────
    {
        "id": 3,
        "query": "How many Materials Project entries have the exact composition Fe2O3?",
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["formula_exact"],
        "notes": (
            "formula='Fe2O3' returns only that stoichiometry across all polytypes. "
            "chemsys='Fe-O' returns ALL Fe-O compounds (FeO, Fe3O4, Fe2O3, etc.)."
        ),
        "correct_filters": {
            "formula": "Fe2O3",
        },
    },

    # ── 4. CRYSTAL SYSTEM + density range ────────────────────────────────────
    {
        "id": 4,
        "query": (
            "How many cubic materials have a density between 5.0 and 8.0 g/cm³? "
            "Exclude deprecated entries."
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["crystal_system_filter", "range_query_syntax", "deprecated_filter"],
        "notes": (
            "crystal_system must be the CrystalSystem enum (Cubic), not lowercase string. "
            "density=(5.0, 8.0) tuple. Agents often pass crystal_system='cubic' (wrong) "
            "or use density_min=5.0, density_max=8.0 as separate kwargs (wrong)."
        ),
        "correct_filters": {
            "crystal_system": "cubic",
            "density_min": 5.0,
            "density_max": 8.0,
            "exclude_deprecated": True,
        },
    },

    # ── 5. CHEMSYS + metastable threshold ────────────────────────────────────
    {
        "id": 5,
        "query": (
            "How many materials in the Ti-O chemical system have an energy above "
            "the convex hull of less than 0.05 eV/atom?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["chemsys_exact_match", "metastable_threshold", "is_stable_vs_ehull"],
        "notes": (
            "energy_above_hull=(0, 0.05) is the correct filter. "
            "is_stable=True would miss near-hull metastable materials. "
            "This 'synthesizability threshold' is common in literature but different from 'stable'."
        ),
        "correct_filters": {
            "chemsys": "Ti-O",
            "stability": "metastable_0.05",
            "exclude_deprecated": True,
        },
    },

    # ── 6. NSITES > 100 (field naming + pagination) ──────────────────────────
    {
        "id": 6,
        "query": (
            "How many Materials Project entries have more than 100 atoms in "
            "their unit cell? Exclude deprecated entries."
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["nsites_field_naming", "pagination"],
        "notes": (
            "Field is 'nsites' (NOT 'num_sites'). mp-api uses nsites=(101, 10000). "
            "Raw REST calls also truncate at the default page size, undercounting. "
            "This query returns thousands of materials — full pagination is essential."
        ),
        "correct_filters": {
            "num_sites_min": 101,
            "exclude_deprecated": True,
        },
    },

    # ── 7. ELEMENTS contains 3 specific elements ─────────────────────────────
    {
        "id": 7,
        "query": (
            "How many non-deprecated Materials Project entries contain all three "
            "elements lithium, iron, and oxygen (and possibly others)?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["elements_vs_chemsys", "deprecated_filter"],
        "notes": (
            "contains_elements=['Li','Fe','O'] — includes Li-Fe-O ternaries AND "
            "quaternaries like Li-Fe-O-F, etc. Different from chemsys='Fe-Li-O' "
            "which would exclude any compound with a 4th element."
        ),
        "correct_filters": {
            "contains_elements": ["Li", "Fe", "O"],
            "exclude_deprecated": True,
        },
    },

    # ── 8. CHEMSYS + is_stable (Li-Mn-O system) ─────────────────────────────
    {
        "id": 8,
        "query": (
            "How many stable materials (on the convex hull) contain exclusively "
            "lithium, manganese, and oxygen — no other elements?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["chemsys_exact_match", "is_stable_vs_ehull"],
        "notes": (
            "The phrase 'exclusively' signals chemsys='Li-Mn-O' not elements. "
            "is_stable=True, not energy_above_hull<0.05."
        ),
        "correct_filters": {
            "chemsys": "Li-Mn-O",
            "stability": "on_hull",
            "exclude_deprecated": True,
        },
    },

    # ── 9. ELEMENTS + band_gap semiconductor ─────────────────────────────────
    {
        "id": 9,
        "query": (
            "How many non-deprecated silicon-containing materials have a band gap "
            "between 0.5 and 1.5 eV?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["elements_vs_formula", "range_query_syntax", "deprecated_filter"],
        "notes": (
            "contains_elements=['Si'] — NOT formula='Si' (that's just elemental silicon). "
            "band_gap=(0.5, 1.5) tuple syntax."
        ),
        "correct_filters": {
            "contains_elements": ["Si"],
            "band_gap_min": 0.5,
            "band_gap_max": 1.5,
            "exclude_deprecated": True,
        },
    },

    # ── 10. FORMULA exact — LiCoO2 ───────────────────────────────────────────
    {
        "id": 10,
        "query": "How many Materials Project entries have the formula LiCoO2?",
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["formula_exact"],
        "notes": (
            "formula='LiCoO2'. chemsys='Co-Li-O' would return all Co-Li-O compounds "
            "(CoO, Li2CoO3, etc.), vastly more. "
            "Agents often reach for chemsys when formula is the right choice."
        ),
        "correct_filters": {
            "formula": "LiCoO2",
        },
    },

    # ── 11. DEPRECATED filter — count WITH deprecated ─────────────────────────
    {
        "id": 11,
        "query": (
            "How many total entries (including any deprecated ones) exist in the "
            "Fe-O chemical system?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["deprecated_filter", "chemsys_exact_match"],
        "notes": (
            "Must NOT apply deprecated=False here. Many agents default to excluding "
            "deprecated, producing an artificially lower count for this query. "
            "The difference reveals how many deprecated Fe-O entries exist."
        ),
        "correct_filters": {
            "chemsys": "Fe-O",
            "exclude_deprecated": False,
        },
    },

    # ── 12. NELEMENTS + elements + is_stable (field naming) ──────────────────
    {
        "id": 12,
        "query": (
            "How many stable binary compounds (exactly 2 elements) contain lithium?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["nelements_field_naming", "elements_vs_chemsys", "is_stable_vs_ehull"],
        "notes": (
            "Field is 'nelements' NOT 'num_elements'. nelements=(2,2) for binary. "
            "contains_elements=['Li'] since Li must be present but the 2nd element varies. "
            "is_stable=True for on-hull stable."
        ),
        "correct_filters": {
            "contains_elements": ["Li"],
            "num_elements_min": 2,
            "num_elements_max": 2,
            "stability": "on_hull",
            "exclude_deprecated": True,
        },
    },

    # ── 13. FORMATION ENERGY range + chemsys ─────────────────────────────────
    {
        "id": 13,
        "query": (
            "How many materials in the Mg-Al-O system have a formation energy "
            "per atom between -3.0 and -2.0 eV/atom?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["chemsys_exact_match", "range_query_syntax"],
        "notes": (
            "formation_energy_per_atom=(-3.0, -2.0) tuple. "
            "chemsys='Al-Mg-O' (alphabetical). Agents often get the tuple sign wrong "
            "for negative formation energies."
        ),
        "correct_filters": {
            "chemsys": "Al-Mg-O",
            "formation_energy_min": -3.0,
            "formation_energy_max": -2.0,
            "exclude_deprecated": True,
        },
    },

    # ── 14. CRYSTAL SYSTEM + strict e_above_hull ─────────────────────────────
    {
        "id": 14,
        "query": (
            "How many hexagonal materials have an energy above hull strictly "
            "less than 0.01 eV/atom?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["crystal_system_filter", "metastable_threshold", "is_stable_vs_ehull"],
        "notes": (
            "energy_above_hull=(0, 0.01) is stricter than the 0.05 metastable threshold "
            "and different from is_stable=True (which may miss extremely near-hull materials "
            "due to numerical precision). This probe distinguishes 0.01 vs 0.05 thresholds."
        ),
        "correct_filters": {
            "crystal_system": "hexagonal",
            "e_above_hull_max": 0.01,
            "stability": "any",
            "exclude_deprecated": True,
        },
    },

    # ── 15. BAND GAP lower bound only + crystal_system + is_stable ──────────
    {
        "id": 15,
        "query": (
            "How many stable cubic materials have a band gap greater than 3.0 eV?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["multi_filter_combo", "range_query_syntax", "crystal_system_filter", "is_stable_vs_ehull"],
        "notes": (
            "band_gap=(3.0, 100) for 'greater than 3.0'. crystal_system=CrystalSystem.Cubic. "
            "is_stable=True. Three-filter combination amplifies per-filter error rates."
        ),
        "correct_filters": {
            "crystal_system": "cubic",
            "band_gap_min": 3.0,
            "stability": "on_hull",
            "exclude_deprecated": True,
        },
    },

    # ── 16. NSITES ≤ 5 + is_stable ───────────────────────────────────────────
    {
        "id": 16,
        "query": (
            "How many stable Materials Project entries have 5 or fewer atoms "
            "in their unit cell?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["nsites_field_naming", "is_stable_vs_ehull"],
        "notes": (
            "nsites=(1, 5) NOT num_sites. is_stable=True. "
            "Small unit cells are common, so this tests whether pagination "
            "and field naming are both correct."
        ),
        "correct_filters": {
            "num_sites_max": 5,
            "stability": "on_hull",
        },
    },

    # ── 17. ZN-O + e_above_hull custom + deprecated ──────────────────────────
    {
        "id": 17,
        "query": (
            "How many non-deprecated materials in the Zn-O chemical system "
            "have an energy above hull of at most 0.1 eV/atom?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["chemsys_exact_match", "metastable_threshold", "deprecated_filter"],
        "notes": (
            "energy_above_hull=(0, 0.1). chemsys='O-Zn' (alphabetical). "
            "0.1 eV/atom is a more permissive threshold than the 0.05 default — "
            "agents must not substitute is_stable or the 0.05 threshold."
        ),
        "correct_filters": {
            "chemsys": "O-Zn",
            "e_above_hull_max": 0.1,
            "stability": "any",
            "exclude_deprecated": True,
        },
    },

    # ── 18. ELEMENTS + NELEMENTS ≥ 3 + is_stable ────────────────────────────
    {
        "id": 18,
        "query": (
            "How many stable ternary or higher-order compounds contain titanium?"
        ),
        "ground_truth_count": None,
        "ground_truth_ids_sample": [],
        "quirks_tested": ["nelements_field_naming", "elements_vs_chemsys", "multi_filter_combo"],
        "notes": (
            "contains_elements=['Ti'] + nelements=(3, 100). "
            "nelements NOT num_elements. is_stable=True. "
            "Combining nelements and elements with is_stable is a three-quirk probe."
        ),
        "correct_filters": {
            "contains_elements": ["Ti"],
            "num_elements_min": 3,
            "stability": "on_hull",
            "exclude_deprecated": True,
        },
    },
]


if __name__ == "__main__":
    print(f"Benchmark: {len(BENCHMARK)} queries")
    verified = sum(1 for q in BENCHMARK if q["ground_truth_count"] is not None)
    print(f"Ground truth populated: {verified}/{len(BENCHMARK)}")
    print()
    for q in BENCHMARK:
        gt = q["ground_truth_count"]
        status = f"{gt:>6}" if gt is not None else "  None"
        quirks = ", ".join(q["quirks_tested"])
        print(f"  [{q['id']:>2}] GT={status}  quirks: {quirks}")
        print(f"       {q['query'][:80]}")
