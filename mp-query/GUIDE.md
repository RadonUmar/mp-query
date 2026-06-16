# How mp-query Works: A Technical Walkthrough

## The Problem It Solves

The Materials Project is a database of ~160,000 computed materials — crystal structures, band gaps, formation energies, stability data. Researchers query it constantly to screen candidates for batteries, semiconductors, catalysts, and more.

The database has a Python client called `mp-api`. When you ask an AI agent to query it, something predictable happens: the agent writes Python code using its training knowledge of the API, and that code is subtly wrong in reproducible ways. Not randomly wrong — *systematically* wrong, in the same places every time.

`mp-query` is a thin wrapper that absorbs those bugs so agents never have to get them right on their own.

---

## Architecture: Four Files, One Data Flow

```
Natural language query
        │
        ▼
   Claude (Anthropic API)
        │ translates to canonical filter dict
        ▼
   mp_query() in core.py         ← the whole point
        │
        ├── validates inputs
        ├── translates to correct mp-api params
        ├── handles enum objects, range tuples, chemsys normalization
        ├── calls MPRester.materials.summary.search()
        └── returns {count, material_ids, query_log, api_parameters_used}
```

| File | Role |
|------|------|
| `mp_query/core.py` | Does all the real work. Single function, ~285 lines. Everything else is scaffolding around it. |
| `mp_query/mcp_server.py` | Wraps `core.py` as an MCP server so Claude Desktop or Claude Code can call it as a tool without any eval plumbing. |
| `benchmark.py` | 18 natural language queries with their ground truth counts and which quirks each one exercises. |
| `run_eval.py` | The experiment runner — 3 conditions × 3 runs each, with token tracking, timing, stability, and error taxonomy. |

---

## What `core.py` Actually Does, Step by Step

The function signature is the entire public API. You pass it human-readable named parameters and get back structured data. Here's what happens inside, in order.

### Step 1 — Composition conflict check (lines 84–97)

```python
n_composition = sum([chemsys is not None, contains_elements is not None, formula is not None])
if n_composition > 1:
    raise ValueError(...)
```

The three composition filters look interchangeable but aren't:

| Filter | What it means |
|--------|--------------|
| `chemsys="Li-Fe-O"` | ONLY materials with exactly Li, Fe, O — no 4th element allowed |
| `contains_elements=["Li","Fe","O"]` | Must have Li, Fe, O — but can also have other elements |
| `formula="LiFeO2"` | This exact stoichiometry, any crystal structure |

An agent asked "find Li-Fe-O materials" will often reach for `elements=` because it's the most obvious parameter name. But that returns Li-Fe-O *plus* Li-Fe-O-Cl, Li-Fe-O-N, and every other compound that happens to contain those three elements — a wildly different count. The function refuses to accept more than one so you can't accidentally combine them.

### Step 2 — chemsys normalization (lines 99–110)

```python
normalized = "-".join(sorted(chemsys.split("-")))
```

`mp-api` requires elements in alphabetical order. `"Li-Fe-O"` must be passed as `"Fe-Li-O"`. An agent that writes `chemsys="Li-Fe-O"` gets no results and no error message — it just silently returns nothing. The function sorts the elements automatically and logs a warning if it had to fix it.

### Step 3 — Range filters → tuple syntax (lines 127–152)

Every numeric filter uses `(min, max)` tuples in the Python client:

```python
api_params["band_gap"] = (1.5, 3.0)       # correct
# NOT: band_gap_min=1.5, band_gap_max=3.0  ← raw REST convention, wrong here
```

The function accepts separate `_min`/`_max` named parameters (which is what a human or an LLM would naturally write), then assembles the tuple internally. If you only provide one bound, it fills in a sensible default for the other.

### Step 4 — Stability disambiguation (lines 154–192)

"Stable" appears in natural language materials science with at least two distinct meanings that produce very different counts:

| Value | What it does | When to use |
|-------|-------------|-------------|
| `stability="on_hull"` | `is_stable=True` — materials exactly on the convex hull | Strict thermodynamic stability |
| `stability="metastable_0.05"` | `energy_above_hull=(0, 0.05)` — within 50 meV/atom of hull | Literature threshold for synthesizability |
| `stability="any"` | No stability filter | You handle it elsewhere |

There's also a conflict guard: if you pass `stability="on_hull"` *and* `e_above_hull_max=0.05`, those contradict each other, so the function raises a `ValueError` explaining why rather than silently picking one.

### Step 5 — CrystalSystem enum conversion (lines 194–209)

This is where the baseline Claude failed on three queries. `mp-api` doesn't accept `crystal_system="cubic"` as a plain string — it requires a `CrystalSystem` enum object from the `emmet` library:

```python
from emmet.core.symmetry import CrystalSystem
api_params["crystal_system"] = CrystalSystem("Cubic")  # correct
# NOT: crystal_system="cubic"                            ← TypeError at runtime
```

The `_CRYSTAL_SYSTEM_MAP` dict normalizes any capitalization, then the function imports and constructs the enum. If the import fails, it falls back to the capitalized string and logs that it did so.

### Step 6 — Deprecated filter (lines 211–221)

```python
if exclude_deprecated:
    api_params["deprecated"] = False
```

`exclude_deprecated=True` is the default. Without this explicit parameter, the API's behavior is ambiguous across versions. Agents often omit it entirely, or apply it in the wrong direction when a query specifically asks to *include* deprecated entries. Query 11 asked for entries "including deprecated ones" — baseline Claude excluded them anyway out of habit and returned 5 instead of 140, a 28× undercount.

### Step 7 — Element/site count field names (lines 223–246)

```python
api_params["num_elements"] = (lo, hi)  # correct in mp-api ≥0.44
api_params["num_sites"] = (lo, hi)     # correct in mp-api ≥0.44
# NOT: "nelements" or "nsites"          ← old REST API names, now deprecated
```

The field names changed between API versions. The raw REST endpoint and pre-0.44 docs used `nelements`/`nsites`. The current Python client's `search()` method uses `num_elements`/`num_sites`. An agent trained on older documentation uses the wrong names, silently returning wrong results.

### Step 8 — The actual API call (lines 248–285)

```python
with MPRester(resolved_key) as mpr:
    docs = mpr.materials.summary.search(
        **api_params,
        fields=["material_id"],
    )
```

Two things matter here:

**`fields=["material_id"]`** — Only fetches the material ID field. Without this, the API returns ~50 fields per material (structure, energy, dielectric tensor, elastic constants, etc.), making large queries slow and memory-hungry.

**Pagination is automatic.** `search()` internally handles all pages and returns a complete list. Raw REST calls default to 15 results per page. A query returning 7,969 materials looks like it returned 15 if you don't implement pagination — a 530× undercount with no error message.

### Step 9 — The return value

```python
return {
    "count": len(material_ids),
    "material_ids": material_ids,
    "query_log": query_log,
    "api_parameters_used": {...},
}
```

The `query_log` is a list of strings documenting every decision made: what filter was applied, why, what the correct field name is, what the tuple syntax looks like, and what came back. Every result comes with a complete audit trail.

---

## Evaluation Methodology (VirBench-style)

The benchmark replicates the core methodology from arXiv 2606.06749 at small scale. Rather than 120 queries across 40 viral pathogens, we use 18 queries across 7 quirk categories from the Materials Project API.

### Three Conditions

**Condition A — Baseline (no tool, no guidance)**
Claude is asked to write a complete Python script using `mp-api` directly, given no tool schema, no quirk documentation, nothing special. The script is saved to a temp file and executed in a subprocess.

**Condition B — Deterministic tool**
Claude is given the `mp_query` tool definition — a JSON schema with unambiguous parameter names and descriptions that make every semantic distinction explicit. Claude translates the natural language query into the canonical filter dict and calls the tool.

**Condition C — Documentation hints (no tool)**
Claude is given the same code-writing task as Condition A, but first receives a written cheat-sheet of every API quirk — the correct syntax, the field names, the enum requirement, the composition semantics. This tests whether knowing the quirks (without structural enforcement) is sufficient.

The gap between C and B shows whether the *structural enforcement* of a tool adds value beyond just *knowing* what to do.

### What Is Measured

| Metric | Definition |
|--------|-----------|
| **Mean accuracy** | Fraction of runs returning the exact correct count |
| **Stability score** | 1 − coefficient of variation across runs, clamped to [0,1]. 1.0 = identical across all runs. |
| **Error type** | CORRECT · EXECUTION_CRASH · WRONG_FILTER · WRONG_COUNT · PARSE_FAILURE |
| **Tokens** | Total Anthropic API tokens consumed per run |
| **Wall time** | Seconds per run including code execution |

### Runs per Condition

Each query is run 3 times per condition to measure run-to-run variance. For Condition B, variance should be zero — the tool is deterministic. For Conditions A and C, variance reveals which failures are consistent (systematic errors always wrong in the same way) vs. stochastic (the model sometimes gets lucky).

### Ground Truth

Ground truth counts were established by running `verify_ground_truth.py`, which calls `mp_query()` with the manually-specified `correct_filters` from `benchmark.py` and records what the live Materials Project API returns. This is a circularity: the ground truth is what our own tool returns for our own filter choices, not an independently-verified answer. For most queries this is unambiguous (e.g., `formula='Fe2O3'` is unambiguous), but for queries involving semantic choices (chemsys vs. elements) the filter-to-intent mapping is our assertion, not verified by a domain expert.

---

## What the Results Show

### Single-run results (initial experiment)

The first run (1 run per condition, Conditions A and B only) showed:

| Condition | Mean Accuracy | Notable failures |
|-----------|:---:|:---|
| A — no tool | 72% | Q1 (chemsys confusion), Q4/Q14/Q15 (CrystalSystem enum crash), Q11 (deprecated filter) |
| B — mp_query | 100% | None |

**The 5 failures in Condition A fell into exactly 3 error types:**

1. **CrystalSystem enum (Q4, Q14, Q15 — execution crash):** Claude passed `crystal_system="cubic"` as a string. The API requires a `CrystalSystem` enum. TypeError, code crashes every time.

2. **Composition semantics (Q1 — wrong count, 10 instead of 3):** Claude used `elements=["Li","Fe","O"]` (contains-at-least) instead of `chemsys="Fe-Li-O"` (exact system). Result looks plausible — invisible without ground truth.

3. **Deprecated filter (Q11 — 28× undercount, 5 instead of 140):** Query asked to *include* deprecated entries. Claude applied `deprecated=False` out of habit. 5 instead of 140, no error.

### What none of these failures are: random

Run Condition A again and you get the same failures on the same queries. The tool eliminates them structurally — it's architecturally impossible to pass a plain string where an enum is needed, composition filter choice is forced, and deprecated handling is always explicit.

### Three-condition results (full experiment)

The full 3-condition × 3-run experiment was run after the initial single-run. Results are in `results.md` and `results_raw.json`. Key questions the third condition answers:

- **Does knowing the quirks (Condition C) close the gap?** If C accuracy ≈ B accuracy, the tool's value is primarily informational — it just tells the agent what to do. If C accuracy < B accuracy even with complete documentation, the tool's structural enforcement is doing real work.
- **How stable is Condition C?** A model that sometimes gets it right and sometimes gets it wrong (high variance) is less useful than one that's consistently wrong — at least the consistent result is predictable.

---

## Why This Pattern Generalizes

The specific bugs here are Materials Project-specific, but the *structure* of the failure is not. Any scientific database with:

- An evolving API where field names change between versions
- Filters with similar-sounding but semantically distinct forms
- Domain vocabulary that maps ambiguously to API parameters
- Objects that require typed enums rather than plain strings
- Large result sets that require explicit pagination

...will produce the same pattern: an AI agent with access to the raw API will be right most of the time, wrong in reproducible domain-specific ways, and the errors will be invisible without verified ground truth.

The VirBench paper found this for NCBI Virus. This project found it for Materials Project. The fix in both cases is the same: encode the domain expertise once in a thin deterministic translation layer, and let the agent focus on intent rather than implementation.
