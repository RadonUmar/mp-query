"""
Populate ground truth counts and sample IDs for all benchmark queries.

Run this ONCE to establish the authoritative answer for each query using
the correct mp-api parameters (as encoded in benchmark.py's correct_filters).

Usage:
    python verify_ground_truth.py              # verify all queries
    python verify_ground_truth.py --ids 1,5,9 # verify specific query IDs
    python verify_ground_truth.py --dry-run    # show what would be run, no API calls

Output:
    - Prints a Python snippet you can paste back into benchmark.py
    - Writes verified_ground_truth.json for run_eval.py to load
"""

import argparse
import json
import os
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from benchmark import BENCHMARK
from mp_query.core import mp_query


GROUND_TRUTH_PATH = Path(__file__).parent / "verified_ground_truth.json"
SAMPLE_SIZE = 5  # how many example mp-ids to record per query


def verify_query(entry: dict, dry_run: bool = False) -> dict:
    filters = dict(entry["correct_filters"])
    query_id = entry["id"]
    query_text = entry["query"]

    print(f"\n[{query_id:>2}] {query_text[:72]}...")
    print(f"     filters: {json.dumps(filters, indent=None)}")

    if dry_run:
        print("     [DRY RUN — no API call]")
        return {"id": query_id, "count": None, "sample_ids": []}

    try:
        result = mp_query(**filters)
        count = result["count"]
        sample = result["material_ids"][:SAMPLE_SIZE]
        print(f"     → COUNT={count}, sample={sample}")
        return {"id": query_id, "count": count, "sample_ids": sample}
    except Exception as exc:
        print(f"     ERROR: {exc}", file=sys.stderr)
        return {"id": query_id, "count": None, "sample_ids": [], "error": str(exc)}


def main():
    parser = argparse.ArgumentParser(description="Verify benchmark ground truth via live MP API")
    parser.add_argument("--ids", help="Comma-separated query IDs to verify (default: all)")
    parser.add_argument("--dry-run", action="store_true", help="Show filters without calling API")
    args = parser.parse_args()

    if not os.environ.get("MP_API_KEY") and not args.dry_run:
        print("ERROR: MP_API_KEY not set. Add it to .env or export it.", file=sys.stderr)
        sys.exit(1)

    target_ids = None
    if args.ids:
        target_ids = set(int(x.strip()) for x in args.ids.split(","))

    queries_to_run = [
        q for q in BENCHMARK
        if target_ids is None or q["id"] in target_ids
    ]

    print(f"Verifying {len(queries_to_run)} benchmark queries against the Materials Project API...")
    if args.dry_run:
        print("(DRY RUN — no API calls)")

    results = {}
    if GROUND_TRUTH_PATH.exists():
        with open(GROUND_TRUTH_PATH) as f:
            results = json.load(f)

    for i, entry in enumerate(queries_to_run):
        verified = verify_query(entry, dry_run=args.dry_run)
        results[str(entry["id"])] = verified
        # Write incrementally so partial progress is saved
        if not args.dry_run:
            with open(GROUND_TRUTH_PATH, "w") as f:
                json.dump(results, f, indent=2)
        # Rate limit: MP API allows ~10 req/s but be polite
        if i < len(queries_to_run) - 1 and not args.dry_run:
            time.sleep(0.5)

    print("\n" + "=" * 70)
    print("PASTE THIS INTO benchmark.py (ground_truth_count and ground_truth_ids_sample):")
    print("=" * 70)
    for qid, r in sorted(results.items(), key=lambda x: int(x[0])):
        print(f"  # id={qid}: count={r.get('count')}  sample={r.get('sample_ids', [])}")

    print(f"\nGround truth written to: {GROUND_TRUTH_PATH}")


if __name__ == "__main__":
    main()
