# mp-query Benchmark — Full Results

> VirBench methodology (arXiv 2606.06749) applied to the Materials Project API.

**Date:** 2026-06-14 22:00  
**Model:** claude-sonnet-4-6  
**Runs per condition:** 3  
**Queries:** 18  
**Conditions:** a, b, c  

---

## Conditions

**A — Baseline:** Claude writes raw mp-api Python code from scratch, executed in subprocess.
**B — Tool:** Claude uses the `mp_query` tool with a canonical, unambiguous schema.
**C — Hints:** Claude writes code but receives a written cheat-sheet of every API quirk first.

---

## Aggregate Results

| Condition | Mean Accuracy | Stability Score | Mean Tokens | Mean Time (s) |
|:----------|:---:|:---:|:---:|:---:|
| A — Baseline | 81% | 0.94 | 339 | 20.3s |
| B — Tool | 100% | 1.00 | 3,386 | 10.7s |
| C — Hints | 94% | 1.00 | 652 | 19.4s |

---

## Per-Query Results

| ID | Query | GT | R1 | R2 | R3 | A-acc | A-stab | R1 | R2 | R3 | B-acc | B-stab | R1 | R2 | R3 | C-acc | C-stab |
|:--:|:---|:--:|:--:|:--:|:--:|:---:|:----:|:--:|:--:|:--:|:---:|:----:|:--:|:--:|:--:|:---:|:----:|
| 1 | How many thermodynamically stable materi... | 3 | 3 | 3 | 3 | 100% | 1.00 | 3 | 3 | 3 | 100% | 1.00 | 3 | 3 | 3 | 100% | 1.00 |
| 2 | How many oxide materials containing lith... | 3500 | 3500 | 3500 | 3500 | 100% | 1.00 | 3500 | 3500 | 3500 | 100% | 1.00 | 3500 | 3500 | 3500 | 100% | 1.00 |
| 3 | How many Materials Project entries have ... | 26 | 26 | 26 | 26 | 100% | 1.00 | 26 | 26 | 26 | 100% | 1.00 | 26 | 26 | 26 | 100% | 1.00 |
| 4 | How many cubic materials have a density ... | 7206 | ERR | 7206 | ERR | 33% | 1.00 | 7206 | 7206 | 7206 | 100% | 1.00 | 7206 | 7206 | 7206 | 100% | 1.00 |
| 5 | How many materials in the Ti-O chemical ... | 44 | 44 | 44 | 44 | 100% | 1.00 | 44 | 44 | 44 | 100% | 1.00 | 44 | 44 | 44 | 100% | 1.00 |
| 6 | How many Materials Project entries have ... | 7969 | 7969 | 7969 | 7969 | 100% | 1.00 | 7969 | 7969 | 7969 | 100% | 1.00 | 7969 | 7969 | 7969 | 100% | 1.00 |
| 7 | How many non-deprecated Materials Projec... | 2945 | 2945 | 2945 | 2945 | 100% | 1.00 | 2945 | 2945 | 2945 | 100% | 1.00 | 2945 | 2945 | 2945 | 100% | 1.00 |
| 8 | How many stable materials (on the convex... | 5 | 5 | 5 | 5 | 100% | 1.00 | 5 | 5 | 5 | 100% | 1.00 | 5 | 5 | 5 | 100% | 1.00 |
| 9 | How many non-deprecated silicon-containi... | 1166 | 1166 | 1166 | 1166 | 100% | 1.00 | 1166 | 1166 | 1166 | 100% | 1.00 | 1166 | 1166 | 1166 | 100% | 1.00 |
| 10 | How many Materials Project entries have ... | 9 | 9 | 9 | 9 | 100% | 1.00 | 9 | 9 | 9 | 100% | 1.00 | 9 | 9 | 9 | 100% | 1.00 |
| 11 | How many total entries (including any de... | 140 | 5 | 5 | 5 | 0% | 1.00 | 140 | 140 | 140 | 100% | 1.00 | ERR | 145 | 145 | 0% | 1.00 |
| 12 | How many stable binary compounds (exactl... | 96 | 96 | 96 | 96 | 100% | 1.00 | 96 | 96 | 96 | 100% | 1.00 | 96 | 96 | 96 | 100% | 1.00 |
| 13 | How many materials in the Mg-Al-O system... | 4 | 4 | 4 | 4 | 100% | 1.00 | 4 | 4 | 4 | 100% | 1.00 | 4 | 4 | 4 | 100% | 1.00 |
| 14 | How many hexagonal materials have an ene... | 4515 | 4515 | ERR | 4515 | 67% | 1.00 | 4515 | 4515 | 4515 | 100% | 1.00 | 4515 | 4515 | 4515 | 100% | 1.00 |
| 15 | How many stable cubic materials have a b... | 650 | ERR | ERR | ERR | 0% | 0.00 | 650 | 650 | 650 | 100% | 1.00 | 650 | 650 | 650 | 100% | 1.00 |
| 16 | How many stable Materials Project entrie... | 5495 | 5495 | 5495 | 5495 | 100% | 1.00 | 5495 | 5495 | 5495 | 100% | 1.00 | 5495 | 5495 | 5495 | 100% | 1.00 |
| 17 | How many non-deprecated materials in the... | 3 | 3 | 3 | 3 | 100% | 1.00 | 3 | 3 | 3 | 100% | 1.00 | 3 | 3 | 3 | 100% | 1.00 |
| 18 | How many stable ternary or higher-order ... | 815 | 815 | 815 | ERR | 67% | 1.00 | 815 | 815 | 815 | 100% | 1.00 | 815 | 815 | 815 | 100% | 1.00 |

---

## Stability Analysis

Stability score: 1.0 = identical results across all runs. 0.0 = maximally variable. Formula: 1 − coefficient of variation, clamped to [0,1].

| ID | Quirks | Stab-A | Stab-B | Stab-C |
|:--:|:---|:---:|:---:|:---:|
| 1 | chemsys_exact_match, is_stable_vs_ehull | 1.00 | 1.00 | 1.00 |
| 2 | elements_vs_chemsys, range_query_syntax, deprecated_fil | 1.00 | 1.00 | 1.00 |
| 3 | formula_exact | 1.00 | 1.00 | 1.00 |
| 4 | crystal_system_filter, range_query_syntax, deprecated_f | 1.00 | 1.00 | 1.00 |
| 5 | chemsys_exact_match, metastable_threshold, is_stable_vs | 1.00 | 1.00 | 1.00 |
| 6 | nsites_field_naming, pagination | 1.00 | 1.00 | 1.00 |
| 7 | elements_vs_chemsys, deprecated_filter | 1.00 | 1.00 | 1.00 |
| 8 | chemsys_exact_match, is_stable_vs_ehull | 1.00 | 1.00 | 1.00 |
| 9 | elements_vs_formula, range_query_syntax, deprecated_fil | 1.00 | 1.00 | 1.00 |
| 10 | formula_exact | 1.00 | 1.00 | 1.00 |
| 11 | deprecated_filter, chemsys_exact_match | 1.00 | 1.00 | 1.00 |
| 12 | nelements_field_naming, elements_vs_chemsys, is_stable_ | 1.00 | 1.00 | 1.00 |
| 13 | chemsys_exact_match, range_query_syntax | 1.00 | 1.00 | 1.00 |
| 14 | crystal_system_filter, metastable_threshold, is_stable_ | 1.00 | 1.00 | 1.00 |
| 15 | multi_filter_combo, range_query_syntax, crystal_system_ | 0.00 | 1.00 | 1.00 |
| 16 | nsites_field_naming, is_stable_vs_ehull | 1.00 | 1.00 | 1.00 |
| 17 | chemsys_exact_match, metastable_threshold, deprecated_f | 1.00 | 1.00 | 1.00 |
| 18 | nelements_field_naming, elements_vs_chemsys, multi_filt | 1.00 | 1.00 | 1.00 |

---

## Error Taxonomy

| Condition | CORRECT | EXECUTION_CRASH | WRONG_FILTER | WRONG_COUNT | PARSE_FAILURE |
|:----------|:---:|:---:|:---:|:---:|:---:|
| A | 44 (81%) | 7 (13%) | 0 (0%) | 3 (6%) | 0 (0%) |
| B | 54 (100%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| C | 51 (94%) | 1 (2%) | 0 (0%) | 2 (4%) | 0 (0%) |

---

## Efficiency: Token Consumption

| Condition | Total Tokens (all runs) | Mean per Run | Mean Time per Run |
|:----------|:---:|:---:|:---:|
| A — Baseline | 18,292 | 339 | 20.3s |
| B — Tool | 182,845 | 3,386 | 10.7s |
| C — Hints | 35,228 | 652 | 19.4s |

---

## Conclusion

Across 18 queries and 3 runs per condition, Condition A (no tool) achieved **81% accuracy** while Condition B (mp_query tool) achieved **100%** — a **+19 pp improvement**.

Condition C (documentation hints, no tool) achieved **94% accuracy**, showing whether knowing the quirks without structural enforcement bridges the gap.

---
_Generated by mp-query eval · Methodology: arXiv 2606.06749 (VirBench) on Materials Project_