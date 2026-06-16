# mp-query — A Deterministic Retrieval Layer for Materials Project

**Hypothesis:** Anthropic's [VirBench paper (arXiv 2606.06749)](https://arxiv.org/abs/2606.06749)
found that AI agents retrieving data from NCBI Virus are highly inconsistent without a
deterministic tool, and that adding one (`gget virus`) raised accuracy to 90%+ and
eliminated run-to-run variance across all tested models.

**This project tests whether the same pattern holds for the Materials Project API** — a
widely-used materials science database with its own set of API quirks that make agent
retrieval unreliable. We benchmark Claude twice on the same 18 materials science queries:
once where it writes raw `mp-api` code itself (Condition A), and once where it uses the
`mp_query` deterministic tool (Condition B).

---

## Why This Is Hard for Agents

The Materials Project API has six distinct quirks that cause agent retrieval to fail:

### 1. Field naming inconsistency
`mp-api`'s Python client uses `nelements` and `nsites`. The raw REST API spec, older
docs, and many Stack Overflow answers use `num_elements` and `num_sites`. An agent
guessing field names from general knowledge gets these wrong silently (the API either
ignores unknown parameters or returns all results).

### 2. Range query syntax mismatch
Numeric filters in the Python client use `(min, max)` tuples:
```python
band_gap=(1.5, 3.0)   # correct
```
The raw REST API uses `band_gap_min=1.5&band_gap_max=3.0`. An agent mixing these conventions
gets a `TypeError` or silently returns wrong results.

### 3. Composition filter semantics
Three filters look similar but mean very different things:
- `chemsys="Li-Fe-O"` — ONLY materials with exactly Li, Fe, O (no 4th element)
- `elements=["Li","Fe","O"]` — must contain at least Li, Fe, O (may have others)
- `formula="LiFeO2"` — exact stoichiometry, any crystal structure

Swapping these produces counts that differ by 10–100×.

### 4. Stability ambiguity
"Stable" in natural language maps to at least two different API filters:
- `is_stable=True` — on the convex hull (energy_above_hull = 0)
- `energy_above_hull=(0, 0.05)` — literature threshold for synthesizability (includes metastable)

These give substantially different counts.

### 5. Deprecated entries
By default, queries may include deprecated MP entries (materials superseded by better
calculations). Omitting `deprecated=False` silently inflates counts.

### 6. Pagination
The REST API defaults to ~15 results per page. A query returning 5,000 materials looks
like it returned 15 if the agent doesn't handle pagination. `mp-api`'s Python client
handles this automatically; raw REST calls don't.

---

## Project Structure

```
mp-query/
├── .env.example              # API key template
├── requirements.txt
├── benchmark.py              # 18 queries with ground truth slots
├── verify_ground_truth.py    # populate ground truth via correct API calls
├── run_eval.py               # run the A/B experiment, write results.md
├── mp_query/
│   ├── __init__.py
│   ├── core.py               # mp_query() function — the deterministic tool
│   └── mcp_server.py         # MCP server exposing mp_query to Claude/MCP clients
└── results.md                # OUTPUT: generated comparison report
```

---

## Setup

> **Python version:** Requires Python 3.12. The pymatgen/networkx stack is not yet
> compatible with Python 3.13+. If your system has a newer Python, use:
> `brew install python@3.12`

```bash
# 1. Clone and create a venv with Python 3.12
cd mp-query
/opt/homebrew/opt/python@3.12/bin/python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 2. Get API keys
#    Materials Project: https://materialsproject.org/api (free, 2-min signup)
#    Anthropic: https://console.anthropic.com
cp .env.example .env
# Edit .env with your keys

# 3. Verify ground truth (run ONCE against the live API, ~5 min)
python verify_ground_truth.py

# 4. Run the evaluation (~30-60 min depending on model)
python run_eval.py
```

---

## Usage: `mp_query` as a Python function

```python
from mp_query import mp_query

# Stable ternaries in Li-Fe-O
result = mp_query(chemsys="Li-Fe-O", stability="on_hull")
print(result["count"])
print(result["query_log"])   # full audit trail

# Si-containing semiconductors
result = mp_query(
    contains_elements=["Si"],
    band_gap_min=0.5,
    band_gap_max=1.5,
    exclude_deprecated=True,
)

# Binary Li compounds (nelements=2, not num_elements=2)
result = mp_query(
    contains_elements=["Li"],
    num_elements_min=2,
    num_elements_max=2,
    stability="on_hull",
)
```

## Usage: MCP server (for Claude Desktop / Claude Code)

```bash
python -m mp_query.mcp_server
```

Add to Claude Desktop config:
```json
{
  "mcpServers": {
    "mp-query": {
      "command": "python",
      "args": ["-m", "mp_query.mcp_server"],
      "env": {"MP_API_KEY": "your-key-here"}
    }
  }
}
```

---

## Benchmark Queries

18 natural language queries, each probing one or more API quirks:

| ID | Quirks tested | Query summary |
|:--:|:---|:---|
| 1 | chemsys_exact_match, is_stable_vs_ehull | Stable Li-Fe-O materials |
| 2 | elements_vs_chemsys, range_query_syntax, deprecated_filter | Li oxides, band gap 1.5–3 eV |
| 3 | formula_exact | All Fe2O3 entries |
| 4 | crystal_system_filter, range_query_syntax | Cubic, density 5–8 g/cm³ |
| 5 | chemsys_exact_match, metastable_threshold | Ti-O, e_above_hull < 0.05 |
| 6 | nsites_field_naming, pagination | >100 atoms in unit cell |
| 7 | elements_vs_chemsys, deprecated_filter | Contains Li, Fe, O (any extras) |
| 8 | chemsys_exact_match, is_stable_vs_ehull | Stable Li-Mn-O materials |
| 9 | elements_vs_formula, range_query_syntax | Si-containing, band gap 0.5–1.5 eV |
| 10 | formula_exact | All LiCoO2 entries |
| 11 | deprecated_filter, chemsys_exact_match | Fe-O including deprecated |
| 12 | nelements_field_naming, elements_vs_chemsys | Stable binary Li compounds |
| 13 | chemsys_exact_match, range_query_syntax | Mg-Al-O, formation energy −3 to −2 eV |
| 14 | crystal_system_filter, metastable_threshold | Hexagonal, e_above_hull < 0.01 |
| 15 | multi_filter_combo, range_query_syntax | Stable cubic, band gap > 3 eV |
| 16 | nsites_field_naming, is_stable_vs_ehull | Stable, ≤5 sites in cell |
| 17 | chemsys_exact_match, metastable_threshold | Zn-O, e_above_hull ≤ 0.1 |
| 18 | nelements_field_naming, elements_vs_chemsys | Stable Ti ternary+ compounds |

---

## Results

<!-- Populated by running python run_eval.py — see results.md -->

| Condition | Mean accuracy | Mean run-to-run σ |
|:---|:---:|:---:|
| A — no tool (raw mp-api) | TBD | TBD |
| B — with mp_query tool | TBD | TBD |

See [results.md](results.md) for full per-query breakdown.

---

## Scope and Limitations

This is a small-N (18 queries), single-domain, single-model replication.
It makes no strong statistical claims but provides:
- A concrete, runnable artifact with real API calls and real numbers
- A methodology that extends naturally to more queries, models, and databases
- An MCP tool that is genuinely useful beyond the benchmark

The `mp_query` tool does not handle every possible Materials Project query
(dielectric tensors, phonon data, XAS spectra, etc.). It raises a clear
`ValueError` for unsupported combinations rather than silently returning wrong results.

---

*Methodology based on [VirBench: Benchmarking AI Agents on Virus Bioinformatics Tasks](https://arxiv.org/abs/2606.06749) (arXiv 2606.06749).*
