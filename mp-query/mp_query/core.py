"""
Deterministic, auditable query layer for the Materials Project API.

Handles the real API quirks that cause agent retrieval to be unreliable:
  - Field naming: mp-api uses 'nelements'/'nsites', NOT 'num_elements'/'num_sites'
  - Range syntax: numeric filters take (min, max) tuples, not separate min/max params
  - Composition semantics: chemsys vs elements vs formula have different matching logic
  - Stability ambiguity: is_stable=True vs energy_above_hull thresholds
  - Deprecated entries: excluded by default but must be explicit
  - Pagination: mp-api.search() retrieves all results; raw REST calls don't
"""

import os
from typing import Optional

from mp_api.client import MPRester


_CRYSTAL_SYSTEM_MAP = {
    "triclinic": "Triclinic",
    "monoclinic": "Monoclinic",
    "orthorhombic": "Orthorhombic",
    "tetragonal": "Tetragonal",
    "trigonal": "Trigonal",
    "hexagonal": "Hexagonal",
    "cubic": "Cubic",
}


def mp_query(
    chemsys: Optional[str] = None,
    contains_elements: Optional[list] = None,
    formula: Optional[str] = None,
    band_gap_min: Optional[float] = None,
    band_gap_max: Optional[float] = None,
    density_min: Optional[float] = None,
    density_max: Optional[float] = None,
    stability: str = "any",
    crystal_system: Optional[str] = None,
    exclude_deprecated: bool = True,
    num_elements_min: Optional[int] = None,
    num_elements_max: Optional[int] = None,
    num_sites_min: Optional[int] = None,
    num_sites_max: Optional[int] = None,
    formation_energy_min: Optional[float] = None,
    formation_energy_max: Optional[float] = None,
    e_above_hull_min: Optional[float] = None,
    e_above_hull_max: Optional[float] = None,
    api_key: Optional[str] = None,
) -> dict:
    """
    Deterministic, correct query against the Materials Project database.

    Canonical filter parameters (unambiguous, self-documenting):
      chemsys             - Exact chemical system, e.g. "Li-Fe-O". Matches ONLY
                            materials containing exactly these elements (no extras).
      contains_elements   - Materials must contain AT LEAST these elements; may have
                            additional elements. e.g. ["Li", "Fe", "O"]
      formula             - Exact stoichiometry, any crystal structure. e.g. "Fe2O3"
      band_gap_min/max    - Band gap range in eV
      density_min/max     - Density range in g/cm³
      stability           - "on_hull": is_stable=True (strictly on convex hull)
                            "metastable_0.05": energy_above_hull in (0, 0.05) eV/atom
                            "any": no stability filter
      crystal_system      - One of: triclinic, monoclinic, orthorhombic, tetragonal,
                            trigonal, hexagonal, cubic
      exclude_deprecated  - If True (default), adds deprecated=False to query
      num_elements_min/max - Range for number of distinct elements (mp-api: 'nelements')
      num_sites_min/max   - Range for number of sites in unit cell (mp-api: 'nsites')
      formation_energy_min/max - Formation energy per atom range in eV/atom
      e_above_hull_min/max - Custom energy-above-hull range (requires stability='any')

    Returns:
      {
        "count": int,
        "material_ids": list[str],
        "query_log": list[str],      # human-readable trace of what was done
        "api_parameters_used": dict, # actual params sent to mp-api
      }
    """
    query_log = []
    api_params = {}

    # ── Composition: exactly one of chemsys / contains_elements / formula ──
    n_composition = sum([
        chemsys is not None,
        contains_elements is not None,
        formula is not None,
    ])
    if n_composition > 1:
        raise ValueError(
            "Specify at most one of: chemsys, contains_elements, formula.\n"
            "  chemsys='Li-Fe-O'         → only Li-Fe-O compounds (no other elements)\n"
            "  contains_elements=['Li','Fe','O'] → must contain these, may have others\n"
            "  formula='LiFeO2'           → exact stoichiometry, any crystal structure\n"
            "Mixing these is ambiguous — choose the one that matches your intent."
        )

    if chemsys is not None:
        normalized = "-".join(sorted(chemsys.split("-")))
        if normalized != chemsys:
            query_log.append(
                f"WARNING: chemsys normalized from '{chemsys}' to '{normalized}' "
                "(mp-api requires alphabetical element order)"
            )
        api_params["chemsys"] = normalized
        query_log.append(
            f"chemsys='{normalized}': matches ONLY materials with exactly these "
            f"elements — NOT a superset. Different from contains_elements={chemsys.split('-')}."
        )

    if contains_elements is not None:
        api_params["elements"] = contains_elements
        query_log.append(
            f"elements={contains_elements}: matches materials containing AT LEAST "
            "these elements (may have additional elements). "
            f"For exact system, use chemsys='{'-'.join(sorted(contains_elements))}'."
        )

    if formula is not None:
        api_params["formula"] = formula
        query_log.append(
            f"formula='{formula}': exact stoichiometry match across all crystal "
            "structures. Different from chemsys which matches the chemical system."
        )

    # ── Numeric range filters (all use tuple syntax in mp-api) ─────────────
    if band_gap_min is not None or band_gap_max is not None:
        lo = band_gap_min if band_gap_min is not None else 0.0
        hi = band_gap_max if band_gap_max is not None else 100.0
        api_params["band_gap"] = (lo, hi)
        query_log.append(
            f"band_gap=({lo}, {hi}) eV — mp-api uses TUPLE syntax, not "
            "separate band_gap_min/band_gap_max params (those are raw REST conventions)."
        )

    if density_min is not None or density_max is not None:
        lo = density_min if density_min is not None else 0.0
        hi = density_max if density_max is not None else 100.0
        api_params["density"] = (lo, hi)
        query_log.append(f"density=({lo}, {hi}) g/cm³ — tuple syntax.")

    if formation_energy_min is not None or formation_energy_max is not None:
        lo = formation_energy_min if formation_energy_min is not None else -100.0
        hi = formation_energy_max if formation_energy_max is not None else 100.0
        # mp-api ≥0.44 renamed formation_energy_per_atom → formation_energy in search()
        api_params["formation_energy_per_atom"] = (lo, hi)
        query_log.append(
            f"formation_energy_per_atom=({lo}, {hi}) eV/atom — "
            "mp-api 0.44+ renamed this to 'formation_energy' in search(); "
            "older versions and the raw REST API use 'formation_energy_per_atom'."
        )

    # ── Stability (semantic disambiguation) ────────────────────────────────
    if stability not in ("on_hull", "metastable_0.05", "any"):
        raise ValueError(
            f"stability must be 'on_hull', 'metastable_0.05', or 'any', got '{stability}'.\n"
            "  'on_hull': is_stable=True (energy_above_hull exactly 0 per MP definition)\n"
            "  'metastable_0.05': energy_above_hull in (0, 0.05) eV/atom — literature threshold\n"
            "  'any': no stability filter"
        )

    if e_above_hull_min is not None or e_above_hull_max is not None:
        if stability != "any":
            raise ValueError(
                "Cannot use both stability and e_above_hull_min/max together — they conflict.\n"
                "Use stability='any' with explicit e_above_hull_min/max for a custom threshold."
            )
        lo = e_above_hull_min if e_above_hull_min is not None else 0.0
        hi = e_above_hull_max if e_above_hull_max is not None else 10.0
        api_params["energy_above_hull"] = (lo, hi)
        query_log.append(
            f"energy_above_hull=({lo}, {hi}) eV/atom — custom threshold. "
            "Note: is_stable=True is NOT the same as energy_above_hull<0.001; "
            "is_stable uses MP's convex hull calculation."
        )
    elif stability == "on_hull":
        api_params["is_stable"] = True
        query_log.append(
            "stability='on_hull' → is_stable=True. "
            "This is MP's flag for materials on the convex hull (energy_above_hull=0). "
            "Different from energy_above_hull<0.05 (metastable threshold used in literature)."
        )
    elif stability == "metastable_0.05":
        api_params["energy_above_hull"] = (0.0, 0.05)
        query_log.append(
            "stability='metastable_0.05' → energy_above_hull=(0, 0.05) eV/atom. "
            "This is a common literature threshold for synthesizability. "
            "Includes materials on the hull (=0) plus near-hull metastable ones."
        )
    else:
        query_log.append("stability='any' — no stability filter applied.")

    # ── Crystal system ──────────────────────────────────────────────────────
    if crystal_system is not None:
        cs_lower = crystal_system.lower()
        if cs_lower not in _CRYSTAL_SYSTEM_MAP:
            raise ValueError(
                f"crystal_system must be one of {list(_CRYSTAL_SYSTEM_MAP.keys())}, "
                f"got '{crystal_system}'."
            )
        canonical = _CRYSTAL_SYSTEM_MAP[cs_lower]
        try:
            from emmet.core.symmetry import CrystalSystem
            api_params["crystal_system"] = CrystalSystem(canonical)
            query_log.append(f"crystal_system=CrystalSystem.{canonical}")
        except (ImportError, ValueError):
            api_params["crystal_system"] = canonical
            query_log.append(f"crystal_system='{canonical}' (string fallback)")

    # ── Deprecated ─────────────────────────────────────────────────────────
    if exclude_deprecated:
        api_params["deprecated"] = False
        query_log.append(
            "deprecated=False: explicitly excluding deprecated MP entries. "
            "Agents that omit this may silently include deprecated entries, inflating counts."
        )
    else:
        query_log.append(
            "exclude_deprecated=False: deprecated entries are NOT filtered out."
        )

    # ── Element/site count (field naming quirk) ─────────────────────────────
    # mp-api ≥0.44: search() uses num_elements / num_sites (high-level names)
    #               _search() uses nelements / nsites (raw REST names)
    # Pre-0.44 docs and the REST spec used nelements/nsites everywhere, which is
    # what agents trained on older docs will guess. The correct current names are
    # num_elements and num_sites for the search() method.
    if num_elements_min is not None or num_elements_max is not None:
        lo = num_elements_min if num_elements_min is not None else 1
        hi = num_elements_max if num_elements_max is not None else 100
        api_params["num_elements"] = (lo, hi)
        query_log.append(
            f"num_elements=({lo}, {hi}): current mp-api search() field name. "
            "Pre-0.44 docs used 'nelements' (the raw REST name); agents trained on "
            "older docs will use the wrong name and get silent failures or all results."
        )

    if num_sites_min is not None or num_sites_max is not None:
        lo = num_sites_min if num_sites_min is not None else 1
        hi = num_sites_max if num_sites_max is not None else 10000
        api_params["num_sites"] = (lo, hi)
        query_log.append(
            f"num_sites=({lo}, {hi}): current mp-api search() field name. "
            "Pre-0.44 docs and raw REST API used 'nsites'; agents may guess either."
        )

    # ── Execute ─────────────────────────────────────────────────────────────
    resolved_key = api_key or os.environ.get("MP_API_KEY")
    if not resolved_key:
        raise ValueError(
            "Materials Project API key required. "
            "Set MP_API_KEY environment variable or pass api_key=... parameter."
        )

    query_log.append(
        f"Executing MPRester.materials.summary.search("
        + ", ".join(f"{k}={v!r}" for k, v in api_params.items())
        + ", fields=['material_id'])"
    )
    query_log.append(
        "Pagination: mp-api.materials.summary.search() retrieves ALL matching "
        "documents automatically (no page limit). Raw REST /materials/summary/ "
        "defaults to 15 per page and requires explicit pagination to get full counts."
    )

    # Only fetch material_id for efficiency; pagination is handled internally by mp-api
    with MPRester(resolved_key) as mpr:
        docs = mpr.materials.summary.search(
            **api_params,
            fields=["material_id"],
        )

    material_ids = [str(doc.material_id) for doc in docs]
    query_log.append(f"Result: {len(material_ids)} materials found.")

    return {
        "count": len(material_ids),
        "material_ids": material_ids,
        "query_log": query_log,
        "api_parameters_used": {
            k: list(v) if isinstance(v, tuple) else v
            for k, v in api_params.items()
        },
    }
