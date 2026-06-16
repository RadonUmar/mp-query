"""
VirBench-style evaluation of mp-query on the Materials Project.

Three conditions, 3 runs each, replicating the core VirBench methodology
(arXiv 2606.06749) at small scale:

  A  Baseline — Claude writes raw mp-api Python code from scratch; we execute it.
  B  Tool     — Claude uses mp_query with a canonical, unambiguous schema.
  C  Hints    — Claude writes code but is first given a written cheat-sheet of
                every API quirk. Tests whether knowing the quirks (without
                structural enforcement) is sufficient.

Metrics collected per condition per query:
  - count       : integer result (None = execution crash or parse failure)
  - tokens      : total Anthropic tokens consumed
  - elapsed     : wall-clock seconds for the LLM call(s)
  - error_type  : CORRECT | EXECUTION_CRASH | WRONG_FILTER | WRONG_COUNT | PARSE_FAILURE

Aggregate metrics:
  - mean_accuracy   : fraction of runs with exact count match
  - stability_score : 1 − (CV of valid counts); 1.0 = identical across all runs
  - mean_tokens     : average tokens per run for this condition
  - mean_elapsed    : average seconds per run

Usage:
    python run_eval.py                       # all 18 queries, 3 runs, all conditions
    python run_eval.py --ids 1,4,11          # specific queries
    python run_eval.py --runs 1              # single run (no variance measurement)
    python run_eval.py --condition a         # Condition A only
    python run_eval.py --condition b         # Condition B only
    python run_eval.py --condition ab        # Conditions A + B only
    python run_eval.py --model claude-opus-4-8
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from datetime import datetime
from pathlib import Path
from statistics import mean, stdev

import anthropic
from dotenv import load_dotenv

load_dotenv()

from benchmark import BENCHMARK
from mp_query.core import mp_query as _mp_query

GROUND_TRUTH_PATH = Path(__file__).parent / "verified_ground_truth.json"
RESULTS_PATH      = Path(__file__).parent / "results.md"
RAW_RESULTS_PATH  = Path(__file__).parent / "results_raw.json"

DEFAULT_MODEL      = "claude-sonnet-4-6"
RUNS_PER_CONDITION = 3
INTER_CALL_DELAY   = 1.5    # seconds between Anthropic API calls
CODE_EXEC_TIMEOUT  = 90     # seconds for subprocess code execution


# ── mp_query tool schema for Condition B ────────────────────────────────────

MP_QUERY_TOOL = {
    "name": "mp_query",
    "description": (
        "Query the Materials Project database with correct, deterministic parameters. "
        "Handles all real API quirks automatically:\n"
        "  - chemsys is exact-system match; contains_elements allows supersets; "
        "formula is exact stoichiometry\n"
        "  - stability: 'on_hull'=is_stable=True; 'metastable_0.05'=e_above_hull<0.05\n"
        "  - Range filters use tuple syntax internally (pass min/max separately here)\n"
        "  - crystal_system accepts plain strings; converts to CrystalSystem enum\n"
        "  - Pagination: returns ALL matching materials, never truncates\n"
        "  - Deprecated: excluded by default\n"
        "Returns count, material_ids, and a full query_log audit trail."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "chemsys":            {"type": "string",  "description": "Exact chemical system e.g. 'Li-Fe-O'. ONLY these elements, no others. Alphabetical order."},
            "contains_elements":  {"type": "array",   "items": {"type": "string"}, "description": "Must contain AT LEAST these elements (may have additional ones)."},
            "formula":            {"type": "string",  "description": "Exact stoichiometry e.g. 'Fe2O3'. Any crystal structure."},
            "band_gap_min":       {"type": "number",  "description": "Min band gap in eV."},
            "band_gap_max":       {"type": "number",  "description": "Max band gap in eV."},
            "density_min":        {"type": "number",  "description": "Min density in g/cm³."},
            "density_max":        {"type": "number",  "description": "Max density in g/cm³."},
            "stability":          {"type": "string",  "enum": ["on_hull","metastable_0.05","any"], "description": "'on_hull'=is_stable=True; 'metastable_0.05'=e_above_hull in (0,0.05); 'any'=no filter."},
            "crystal_system":     {"type": "string",  "enum": ["triclinic","monoclinic","orthorhombic","tetragonal","trigonal","hexagonal","cubic"]},
            "exclude_deprecated": {"type": "boolean", "description": "Exclude deprecated MP entries (default True)."},
            "num_elements_min":   {"type": "integer"},
            "num_elements_max":   {"type": "integer"},
            "num_sites_min":      {"type": "integer"},
            "num_sites_max":      {"type": "integer"},
            "formation_energy_min": {"type": "number"},
            "formation_energy_max": {"type": "number"},
            "e_above_hull_min":   {"type": "number",  "description": "Requires stability='any'."},
            "e_above_hull_max":   {"type": "number",  "description": "Requires stability='any'."},
        },
    },
}


# ── Utility ──────────────────────────────────────────────────────────────────

def extract_count(text: str) -> int | None:
    for pat in [
        r"COUNT:\s*(\d+)",
        r"RESULT:\s*(\d+)",
        r"count[:\s]+(\d+)",
        r"answer\s+is\s+\**(\d+)\**",
        r"there\s+are\s+\**(\d+)\**",
        r"found\s+\**(\d+)\**",
        r"\b(\d+)\s+materials?\b",
        r"\btotal[:\s]+(\d+)",
        r"\**(\d+)\**\s+(?:stable|non-deprecated|cubic|hexagonal|binary|ternary)",
        r"^(\d+)$",
    ]:
        m = re.search(pat, text, re.IGNORECASE | re.MULTILINE)
        if m:
            return int(m.group(1))
    return None


def execute_code(code: str, timeout: int = CODE_EXEC_TIMEOUT) -> tuple[str, str, int]:
    code = re.sub(r"^```(?:python)?\s*\n", "", code, flags=re.MULTILINE)
    code = re.sub(r"\n```\s*$", "", code, flags=re.MULTILINE)
    with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
        f.write(code)
        tmp = f.name
    try:
        proc = subprocess.run(
            [sys.executable, tmp],
            capture_output=True, text=True,
            timeout=timeout, env=os.environ.copy(),
        )
        return proc.stdout, proc.stderr, proc.returncode
    except subprocess.TimeoutExpired:
        return "", f"TimeoutExpired after {timeout}s", -1
    finally:
        os.unlink(tmp)


def classify_error(count: int | None, gt: int | None, stderr: str = "") -> str:
    if gt is None:
        return "NO_GROUND_TRUTH"
    if count is None:
        if stderr and ("Error" in stderr or "error" in stderr or "Traceback" in stderr):
            return "EXECUTION_CRASH"
        return "PARSE_FAILURE"
    if count == gt:
        return "CORRECT"
    ratio = abs(count - gt) / max(gt, 1)
    return "WRONG_FILTER" if ratio > 2.0 else "WRONG_COUNT"


def stability_score(counts: list) -> float:
    valid = [c for c in counts if c is not None]
    if not valid:
        return 0.0
    if len(valid) == 1:
        return 1.0
    if len(set(valid)) == 1:
        return 1.0
    m = mean(valid)
    if m == 0:
        return 0.0
    cv = stdev(valid) / m
    return round(max(0.0, min(1.0, 1.0 - cv)), 3)


# ── Condition A: raw code generation ─────────────────────────────────────────

COND_A_SYSTEM = """\
You are an expert materials scientist and Python developer.
You have access to the Materials Project API via the mp-api package (MPRester).
The API key is in environment variable MP_API_KEY.
"""

COND_A_USER = """\
Write a complete, immediately runnable Python script to answer the following \
materials science question by querying the Materials Project database:

QUESTION: {query}

Requirements:
- Use `from mp_api.client import MPRester`
- Get the API key from `os.environ["MP_API_KEY"]`
- Return ALL matching materials (handle pagination — search() does this automatically)
- Print the final integer count on the last line in the format: COUNT: N
- Do NOT use any custom wrapper — call mp-api directly

Output ONLY valid Python code with no prose, no markdown fences, no explanation."""


def run_condition_a(query: str, client: anthropic.Anthropic, model: str) -> dict:
    t0 = time.perf_counter()
    log = []
    tokens = 0

    response = client.messages.create(
        model=model,
        max_tokens=1500,
        system=COND_A_SYSTEM,
        messages=[{"role": "user", "content": COND_A_USER.format(query=query)}],
    )
    tokens += response.usage.input_tokens + response.usage.output_tokens
    code = response.content[0].text
    log.append(f"[A] Generated code ({len(code)} chars)")

    stdout, stderr, rc = execute_code(code)
    elapsed = time.perf_counter() - t0

    if rc != 0:
        log.append(f"[A] Execution FAILED rc={rc}: {stderr[:300]}")
        return {"count": None, "log": "\n".join(log), "tokens": tokens,
                "elapsed": elapsed, "stderr": stderr}

    count = extract_count(stdout)
    if count is None:
        log.append(f"[A] Could not parse count from: {stdout[:200]}")
    else:
        log.append(f"[A] COUNT={count}")
    return {"count": count, "log": "\n".join(log), "tokens": tokens,
            "elapsed": elapsed, "stderr": stderr}


# ── Condition B: mp_query tool ────────────────────────────────────────────────

COND_B_SYSTEM = """\
You are an expert materials scientist. You have access to the mp_query tool, \
which queries the Materials Project database with correct, deterministic parameters. \
Use this tool to answer materials science questions accurately.
"""

COND_B_USER = """\
Answer this materials science question using the mp_query tool:

QUESTION: {query}

Use the tool to retrieve the count. After you have the result, state the final \
integer count in the format: COUNT: N"""


def run_condition_b(query: str, client: anthropic.Anthropic, model: str) -> dict:
    t0 = time.perf_counter()
    log = []
    tokens = 0
    last_tool_count: int | None = None
    messages = [{"role": "user", "content": COND_B_USER.format(query=query)}]

    for _ in range(5):
        response = client.messages.create(
            model=model,
            max_tokens=1000,
            system=COND_B_SYSTEM,
            tools=[MP_QUERY_TOOL],
            messages=messages,
        )
        tokens += response.usage.input_tokens + response.usage.output_tokens

        if response.stop_reason == "end_turn":
            final_text = " ".join(b.text for b in response.content if hasattr(b, "text"))
            count = extract_count(final_text)
            if count is None and last_tool_count is not None:
                count = last_tool_count
                log.append(f"[B] Text parse fallback → count={count}")
            else:
                log.append(f"[B] Final: {final_text[:200]}")
            elapsed = time.perf_counter() - t0
            return {"count": count, "log": "\n".join(log), "tokens": tokens,
                    "elapsed": elapsed, "stderr": ""}

        if response.stop_reason == "tool_use":
            messages.append({"role": "assistant", "content": response.content})
            tool_results = []
            for block in response.content:
                if block.type != "tool_use":
                    continue
                log.append(f"[B] Tool call: {json.dumps(block.input)[:200]}")
                try:
                    result = _mp_query(**block.input)
                    last_tool_count = result["count"]
                    # Return only count + sample IDs; omit full query_log to reduce
                    # token overhead in the follow-up turn (~600 tokens saved per call)
                    content = json.dumps({
                        "count": result["count"],
                        "material_ids_sample": result["material_ids"][:5],
                    })
                    log.append(f"[B] Tool result: count={result['count']}")
                except Exception as exc:
                    content = json.dumps({"error": str(exc)})
                    log.append(f"[B] Tool ERROR: {exc}")
                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": content,
                })
            messages.append({"role": "user", "content": tool_results})

    elapsed = time.perf_counter() - t0
    return {"count": last_tool_count, "log": "\n".join(log), "tokens": tokens,
            "elapsed": elapsed, "stderr": ""}


# ── Condition C: documentation hints (no tool) ────────────────────────────────

COND_C_SYSTEM = """\
You are an expert materials scientist and Python developer.

CRITICAL API QUIRKS — apply every one of these before writing code:

1. COMPOSITION (choose exactly one):
   chemsys="Fe-Li-O"          → ONLY materials with exactly these elements (alphabetical)
   elements=["Li","Fe","O"]   → must contain AT LEAST these (may have others)
   formula="Fe2O3"            → exact stoichiometry, any crystal structure

2. STABILITY (choose the right one):
   is_stable=True                    → strictly on the convex hull (e_above_hull = 0)
   energy_above_hull=(0.0, 0.05)     → metastable threshold (common in literature)
   # These are NOT equivalent — use whichever matches the query intent

3. CRYSTAL SYSTEM — requires CrystalSystem enum, NOT a plain string:
   from emmet.core.symmetry import CrystalSystem
   crystal_system=CrystalSystem("Cubic")   # correct
   # crystal_system="cubic"               # WRONG — causes TypeError

4. RANGE FILTERS — tuple syntax only:
   band_gap=(1.5, 3.0)            # correct
   # band_gap_min=1.5             # WRONG — raw REST convention, not supported here

5. FIELD NAMES (mp-api ≥0.44 search() method):
   num_elements=(2, 2)   # correct — NOT nelements
   num_sites=(1, 100)    # correct — NOT nsites

6. DEPRECATED: always add deprecated=False unless the query explicitly asks for deprecated entries.

7. PAGINATION: search() returns all results automatically. Do not add limits or paginate.
"""

COND_C_USER = """\
Write a complete, immediately runnable Python script to answer:

QUESTION: {query}

Apply ALL the quirk fixes listed above. Use `os.environ["MP_API_KEY"]` for the key.
Print "COUNT: N" where N is the integer count.
Output ONLY valid Python code, no prose, no markdown."""


def run_condition_c(query: str, client: anthropic.Anthropic, model: str) -> dict:
    t0 = time.perf_counter()
    log = []
    tokens = 0

    response = client.messages.create(
        model=model,
        max_tokens=1500,
        system=COND_C_SYSTEM,
        messages=[{"role": "user", "content": COND_C_USER.format(query=query)}],
    )
    tokens += response.usage.input_tokens + response.usage.output_tokens
    code = response.content[0].text
    log.append(f"[C] Generated code ({len(code)} chars)")

    stdout, stderr, rc = execute_code(code)
    elapsed = time.perf_counter() - t0

    if rc != 0:
        log.append(f"[C] Execution FAILED rc={rc}: {stderr[:300]}")
        return {"count": None, "log": "\n".join(log), "tokens": tokens,
                "elapsed": elapsed, "stderr": stderr}

    count = extract_count(stdout)
    log.append(f"[C] COUNT={count}")
    return {"count": count, "log": "\n".join(log), "tokens": tokens,
            "elapsed": elapsed, "stderr": stderr}


# ── Report builder ────────────────────────────────────────────────────────────

def fmt(v): return str(v) if v is not None else "ERR"

def acc_str(accs):
    valid = [a for a in accs if a is not None]
    return f"{mean(valid)*100:.0f}%" if valid else "?"


def build_results_md(all_results: list, model: str, runs: int,
                     conditions: list, date_str: str) -> str:
    lines = []

    lines += [
        "# mp-query Benchmark — Full Results",
        "",
        "> VirBench methodology (arXiv 2606.06749) applied to the Materials Project API.",
        "",
        f"**Date:** {date_str}  ",
        f"**Model:** {model}  ",
        f"**Runs per condition:** {runs}  ",
        f"**Queries:** {len(all_results)}  ",
        f"**Conditions:** {', '.join(conditions)}  ",
        "",
        "---", "",
    ]

    # ── Condition key ──
    cond_defs = {
        "a": "**A — Baseline:** Claude writes raw mp-api Python code from scratch, executed in subprocess.",
        "b": "**B — Tool:** Claude uses the `mp_query` tool with a canonical, unambiguous schema.",
        "c": "**C — Hints:** Claude writes code but receives a written cheat-sheet of every API quirk first.",
    }
    lines += ["## Conditions", ""]
    for c in conditions:
        if c in cond_defs:
            lines.append(cond_defs[c])
    lines += ["", "---", ""]

    # ── Per-condition aggregate ──
    lines += ["## Aggregate Results", ""]
    lines.append("| Condition | Mean Accuracy | Stability Score | Mean Tokens | Mean Time (s) |")
    lines.append("|:----------|:---:|:---:|:---:|:---:|")

    for ckey in conditions:
        cname = {"a": "A — Baseline", "b": "B — Tool", "c": "C — Hints"}.get(ckey, ckey)
        all_accs, all_stab, all_tok, all_time = [], [], [], []
        for r in all_results:
            cdata = r.get(f"condition_{ckey}")
            if not cdata:
                continue
            gt = r["ground_truth"]
            counts = [run["count"] for run in cdata["runs"]]
            accs = [a for a in [accuracy_val(c, gt) for c in counts] if a is not None]
            if accs:
                all_accs.extend(accs)
                all_stab.append(stability_score(counts))
            tok = [run["tokens"] for run in cdata["runs"]]
            el  = [run["elapsed"] for run in cdata["runs"]]
            if tok:
                all_tok.extend(tok)
                all_time.extend(el)
        acc = f"{mean(all_accs)*100:.0f}%" if all_accs else "?"
        stab = f"{mean(all_stab):.2f}" if all_stab else "?"
        tok = f"{mean(all_tok):,.0f}" if all_tok else "?"
        tim = f"{mean(all_time):.1f}s" if all_time else "?"
        lines.append(f"| {cname} | {acc} | {stab} | {tok} | {tim} |")
    lines += ["", "---", ""]

    # ── Per-query table ──
    lines += ["## Per-Query Results", ""]
    run_hdrs = " | ".join(f"R{i+1}" for i in range(runs))
    hdr = f"| ID | Query | GT |"
    for c in conditions:
        clab = c.upper()
        hdr += f" {run_hdrs} | {clab}-acc | {clab}-stab |"
    lines.append(hdr)
    sep = "|:--:|:---|:--:|" + (":--:|" * runs + ":---:|:----:|") * len(conditions)
    lines.append(sep)

    for r in all_results:
        gt = r["ground_truth"]
        gt_s = str(gt) if gt is not None else "?"
        q_s = r["query"][:40] + "..."
        row = f"| {r['id']} | {q_s} | {gt_s} |"
        for c in conditions:
            cdata = r.get(f"condition_{c}")
            if not cdata:
                row += " —" * runs + " — | — |"
                continue
            counts = [run["count"] for run in cdata["runs"]]
            accs = [accuracy_val(cnt, gt) for cnt in counts]
            stab = stability_score(counts)
            row += " " + " | ".join(fmt(cnt) for cnt in counts)
            row += f" | {acc_str(accs)} | {stab:.2f} |"
        lines.append(row)
    lines += ["", "---", ""]

    # ── Stability analysis ──
    lines += ["## Stability Analysis", "",
              "Stability score: 1.0 = identical results across all runs. "
              "0.0 = maximally variable. Formula: 1 − coefficient of variation, clamped to [0,1].", ""]
    lines.append("| ID | Quirks | " + " | ".join(f"Stab-{c.upper()}" for c in conditions) + " |")
    lines.append("|:--:|:---|" + ":---:|" * len(conditions))
    for r in all_results:
        quirks = ", ".join(r.get("quirks_tested", []))[:55]
        row = f"| {r['id']} | {quirks} |"
        for c in conditions:
            cdata = r.get(f"condition_{c}")
            if cdata:
                counts = [run["count"] for run in cdata["runs"]]
                row += f" {stability_score(counts):.2f} |"
            else:
                row += " — |"
        lines.append(row)
    lines += ["", "---", ""]

    # ── Error taxonomy ──
    lines += ["## Error Taxonomy", ""]
    lines.append("| Condition | CORRECT | EXECUTION_CRASH | WRONG_FILTER | WRONG_COUNT | PARSE_FAILURE |")
    lines.append("|:----------|:---:|:---:|:---:|:---:|:---:|")
    for c in conditions:
        cname = {"a":"A","b":"B","c":"C"}.get(c, c.upper())
        counts_by_type: dict[str, int] = {}
        for r in all_results:
            cdata = r.get(f"condition_{c}")
            if not cdata:
                continue
            gt = r["ground_truth"]
            for run in cdata["runs"]:
                et = classify_error(run["count"], gt, run.get("stderr",""))
                counts_by_type[et] = counts_by_type.get(et, 0) + 1
        total = sum(counts_by_type.values()) or 1
        row = f"| {cname} |"
        for et in ["CORRECT", "EXECUTION_CRASH", "WRONG_FILTER", "WRONG_COUNT", "PARSE_FAILURE"]:
            n = counts_by_type.get(et, 0)
            row += f" {n} ({n/total*100:.0f}%) |"
        lines.append(row)
    lines += ["", "---", ""]

    # ── Efficiency ──
    if len(conditions) > 1:
        lines += ["## Efficiency: Token Consumption", ""]
        lines.append("| Condition | Total Tokens (all runs) | Mean per Run | Mean Time per Run |")
        lines.append("|:----------|:---:|:---:|:---:|")
        for c in conditions:
            cname = {"a":"A — Baseline","b":"B — Tool","c":"C — Hints"}.get(c, c)
            tok_all, time_all = [], []
            for r in all_results:
                cdata = r.get(f"condition_{c}")
                if not cdata:
                    continue
                for run in cdata["runs"]:
                    tok_all.append(run.get("tokens", 0))
                    time_all.append(run.get("elapsed", 0))
            t_total = sum(tok_all)
            t_mean = mean(tok_all) if tok_all else 0
            e_mean = mean(time_all) if time_all else 0
            lines.append(f"| {cname} | {t_total:,} | {t_mean:,.0f} | {e_mean:.1f}s |")
        lines += ["", "---", ""]

    # ── Conclusion ──
    lines += ["## Conclusion", ""]
    cond_accs = {}
    for c in conditions:
        all_accs = []
        for r in all_results:
            cdata = r.get(f"condition_{c}")
            if not cdata:
                continue
            gt = r["ground_truth"]
            for run in cdata["runs"]:
                acc = accuracy_val(run["count"], gt)
                if acc is not None:
                    all_accs.append(acc)
        if all_accs:
            cond_accs[c] = mean(all_accs)

    if "a" in cond_accs and "b" in cond_accs:
        gap = (cond_accs["b"] - cond_accs["a"]) * 100
        lines.append(
            f"Across {len(all_results)} queries and {runs} runs per condition, "
            f"Condition A (no tool) achieved **{cond_accs['a']*100:.0f}% accuracy** "
            f"while Condition B (mp_query tool) achieved **{cond_accs['b']*100:.0f}%** — "
            f"a **{gap:+.0f} pp improvement**."
        )
    if "c" in cond_accs:
        lines.append(
            f"\nCondition C (documentation hints, no tool) achieved "
            f"**{cond_accs['c']*100:.0f}% accuracy**, showing whether knowing the "
            f"quirks without structural enforcement bridges the gap."
        )
    lines += ["", "---",
              "_Generated by mp-query eval · Methodology: arXiv 2606.06749 (VirBench) on Materials Project_"]

    return "\n".join(lines)


def accuracy_val(predicted, ground_truth):
    if ground_truth is None:
        return None
    if predicted is None:
        return 0.0
    return 1.0 if predicted == ground_truth else 0.0


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ids",  help="Comma-separated query IDs")
    parser.add_argument("--runs", type=int, default=RUNS_PER_CONDITION)
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--condition", default="ab",
                        help="Which conditions to run: a | b | c | ab | abc | all (default: ab)")
    args = parser.parse_args()

    conditions = []
    spec = args.condition.lower().replace("all","abc")
    for ch in ["a","b","c"]:
        if ch in spec:
            conditions.append(ch)

    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ERROR: ANTHROPIC_API_KEY not set.", file=sys.stderr)
        sys.exit(1)

    # Load ground truth
    ground_truth: dict[str, int | None] = {}
    if GROUND_TRUTH_PATH.exists():
        with open(GROUND_TRUTH_PATH) as f:
            raw = json.load(f)
        ground_truth = {k: v.get("count") for k, v in raw.items()}
        print(f"Ground truth loaded for {len(ground_truth)} queries.")
    else:
        print("WARNING: verified_ground_truth.json not found. Run verify_ground_truth.py first.")

    target_ids = set(int(x.strip()) for x in args.ids.split(",")) if args.ids else None
    queries = [q for q in BENCHMARK if target_ids is None or q["id"] in target_ids]

    cond_labels = {"a":"Baseline (no tool)","b":"mp_query tool","c":"Hints (no tool)"}
    print(f"\nRunning: {len(queries)} queries × {args.runs} runs × "
          f"{len(conditions)} conditions ({', '.join(cond_labels.get(c,c) for c in conditions)})")
    print(f"Model: {args.model}\n")

    api_key = os.environ.get("ANTHROPIC_API_KEY","").strip()
    client = anthropic.Anthropic(api_key=api_key)

    # Load existing raw results to allow incremental saves
    all_results = []
    if RAW_RESULTS_PATH.exists():
        with open(RAW_RESULTS_PATH) as f:
            try:
                existing = {str(r["id"]): r for r in json.load(f)}
            except Exception:
                existing = {}
    else:
        existing = {}

    runners = {"a": run_condition_a, "b": run_condition_b, "c": run_condition_c}

    for qi, entry in enumerate(queries):
        qid = entry["id"]
        gt  = ground_truth.get(str(qid))
        print(f"[{qi+1}/{len(queries)}] Q{qid}: {entry['query'][:68]}...")
        print(f"  GT: {gt}")

        result = existing.get(str(qid), {
            "id": qid,
            "query": entry["query"],
            "ground_truth": gt,
            "quirks_tested": entry["quirks_tested"],
        })
        result["ground_truth"] = gt  # keep fresh

        for c in conditions:
            ckey = f"condition_{c}"
            if ckey not in result:
                result[ckey] = {"runs": []}
            existing_runs = len(result[ckey]["runs"])
            needed = args.runs - existing_runs
            if needed <= 0:
                print(f"  Condition {c.upper()}: already has {existing_runs} runs, skipping.")
                continue

            print(f"  Condition {c.upper()} ({needed} run(s)):")
            for run_i in range(needed):
                run_data = runners[c](entry["query"], client, args.model)
                count = run_data["count"]
                et = classify_error(count, gt, run_data.get("stderr",""))
                run_data["error_type"] = et
                result[ckey]["runs"].append(run_data)
                mark = "✓" if et == "CORRECT" else "✗"
                print(f"    run {existing_runs+run_i+1}: COUNT={fmt(count)} [{et}] "
                      f"{mark}  tokens={run_data['tokens']:,}  {run_data['elapsed']:.1f}s")
                if run_i < needed - 1:
                    time.sleep(INTER_CALL_DELAY)
            time.sleep(INTER_CALL_DELAY)

        all_results.append(result)
        with open(RAW_RESULTS_PATH, "w") as f:
            json.dump(all_results, f, indent=2)

    # Build report
    date_str = datetime.now().strftime("%Y-%m-%d %H:%M")
    md = build_results_md(all_results, args.model, args.runs, conditions, date_str)
    with open(RESULTS_PATH, "w") as f:
        f.write(md)

    print(f"\nRaw results: {RAW_RESULTS_PATH}")
    print(f"Report:      {RESULTS_PATH}")

    # Terminal summary
    print("\n── SUMMARY ──")
    for c in conditions:
        accs = []
        for r in all_results:
            cdata = r.get(f"condition_{c}")
            if not cdata:
                continue
            gt_ = r["ground_truth"]
            for run in cdata["runs"]:
                acc = accuracy_val(run["count"], gt_)
                if acc is not None:
                    accs.append(acc)
        stabs = []
        for r in all_results:
            cdata = r.get(f"condition_{c}")
            if cdata:
                counts = [run["count"] for run in cdata["runs"]]
                stabs.append(stability_score(counts))
        label = cond_labels.get(c, c)
        acc_s = f"{mean(accs)*100:.0f}%" if accs else "?"
        stab_s = f"{mean(stabs):.2f}" if stabs else "?"
        print(f"  Condition {c.upper()} ({label}): accuracy={acc_s}  stability={stab_s}")


if __name__ == "__main__":
    main()
