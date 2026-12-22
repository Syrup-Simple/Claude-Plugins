#!/usr/bin/env python3
"""Helpers for ffuf: analyze JSON results, write a request skeleton, generate wordlists.

  ffuf_helper.py analyze results.json [--top 10]
  ffuf_helper.py request -o req.txt --method POST --url https://host/path --header "Authorization: Bearer X" --body '{"q":"FUZZ"}'
  ffuf_helper.py wordlist numbers --start 1 --end 1000 -o ids.txt
  ffuf_helper.py wordlist padded --start 1 --end 999 --width 4 -o ids.txt
  ffuf_helper.py wordlist dates --start 2026-01-01 --end 2026-12-31 --format %Y%m%d -o dates.txt

Standard library only; Python 3.8 or later.
"""
import argparse
import base64
import binascii
import datetime as dt
import json
import statistics
import sys
from collections import Counter, defaultdict
from urllib.parse import urlsplit


# ---------- analyze ----------

def decode_inputs(rows):
    """ffuf's -json output base64-encodes every input value (its -of json file doesn't): decode them."""
    for r in rows:
        for k, v in (r.get("input") or {}).items():
            try:
                r["input"][k] = base64.b64decode(v, validate=True).decode("utf-8", "replace")
            except (binascii.Error, TypeError, ValueError):
                pass                                      # not encoded after all: leave it as it is
    return rows


def load_results(path):
    with open(path, encoding="utf-8") as f:
        text = f.read().strip()
    if not text:
        return []
    if text.startswith("{") and "\n{" in text:          # -json output: one object per line
        return decode_inputs([json.loads(line) for line in text.splitlines() if line.strip()])
    data = json.loads(text)
    if isinstance(data, dict):
        return data["results"] if "results" in data else decode_inputs([data])   # -of json file, or a single -json line
    return data


def describe(r):
    inputs = r.get("input") or {}
    words = ", ".join(f"{k}={v}" for k, v in inputs.items() if k != "FFUFHASH")
    return f"{r.get('status')}  size={r.get('length')} words={r.get('words')} lines={r.get('lines')}  {r.get('url', '')}  [{words}]"


def outliers(rows, key):
    """Rows whose value for key is rare within their status group (fewer than 10% share it)."""
    if len(rows) < 5:
        return []
    counts = Counter(r.get(key) for r in rows)
    return [r for r in rows if counts[r.get(key)] / len(rows) < 0.10]


def analyze(args):
    results = load_results(args.file)
    if not results:
        print("No results in the file.")
        return
    by_status = defaultdict(list)
    for r in results:
        by_status[r.get("status")].append(r)

    print(f"{len(results)} results\n\nBy status:")
    for status in sorted(by_status, key=lambda s: (s is None, s)):
        rows = by_status[status]
        sizes = Counter(r.get("length") for r in rows).most_common(3)
        common = ", ".join(f"{size} bytes x{n}" for size, n in sizes)
        print(f"  {status}: {len(rows)}  (most common sizes: {common})")

    print("\nStand-outs (sizes, word or line counts that are rare within their status):")
    seen = set()
    shown = 0
    for status, rows in sorted(by_status.items(), key=lambda kv: (kv[0] is None, kv[0])):
        for key in ("length", "words", "lines"):
            for r in outliers(rows, key):
                ident = r.get("url") or json.dumps(r.get("input"), sort_keys=True)
                if ident in seen or shown >= args.top:
                    continue
                seen.add(ident)
                shown += 1
                print("  " + describe(r))
    if not shown:
        print("  none: the responses within each status look alike")

    durations = [r.get("duration") for r in results if isinstance(r.get("duration"), (int, float))]
    if len(durations) >= 5:
        cutoff = statistics.median(durations) * 3
        slow = sorted((r for r in results if (r.get("duration") or 0) > cutoff), key=lambda r: -r["duration"])
        print(f"\nSlow responses (over 3x the median of {statistics.median(durations) / 1e6:.0f} ms):")
        for r in slow[: args.top]:
            print(f"  {r['duration'] / 1e6:.0f} ms  " + describe(r))
        if not slow:
            print("  none")

    flags = {
        "Server errors (500-599)": [r for r in results if isinstance(r.get("status"), int) and 500 <= r["status"] < 600],
        "Auth required (401/403)": [r for r in results if r.get("status") in (401, 403)],
        "Redirects": [r for r in results if r.get("status") in (301, 302, 303, 307, 308)],
    }
    for title, rows in flags.items():
        if rows:
            print(f"\n{title}: {len(rows)}")
            for r in rows[: args.top]:
                extra = f" -> {r['redirectlocation']}" if r.get("redirectlocation") else ""
                print("  " + describe(r) + extra)

    print("\nVerify every lead by hand before reporting it.")


# ---------- request ----------

def request(args):
    parts = urlsplit(args.url)
    if not parts.scheme or not parts.netloc:
        sys.exit("--url must be a full URL, for example https://target.example/api/FUZZ")
    path = parts.path or "/"
    if parts.query:
        path += "?" + parts.query
    lines = [f"{args.method.upper()} {path} HTTP/1.1", f"Host: {parts.netloc}"]
    for h in args.header or []:
        if ":" not in h:
            sys.exit(f"Header needs 'Name: value': {h!r}")
        if h.split(":", 1)[0].strip().lower() == "content-length":
            continue                                      # length changes per payload
        lines.append(h.strip())
    text = "\r\n".join(lines) + "\r\n\r\n" + (args.body or "")
    if "FUZZ" not in text:
        print("Warning: no FUZZ keyword in the request; add one where the payload goes.", file=sys.stderr)
    with open(args.output, "w", encoding="utf-8", newline="") as f:
        f.write(text)
    proto = parts.scheme
    print(f"Wrote {args.output}. Run: ffuf -request {args.output} -request-proto {proto} -w wordlist.txt -ac")
    print("It may contain credentials: keep it out of version control and delete it when testing ends.")


# ---------- wordlist ----------

def wordlist(args):
    if args.kind in ("numbers", "padded"):
        if args.end < args.start:
            sys.exit("--end must be at least --start")
        step = args.step or 1
        width = args.width if args.kind == "padded" else 0
        words = (str(n).zfill(width) for n in range(args.start, args.end + 1, step))
    else:
        try:
            start = dt.date.fromisoformat(args.start_date)
            end = dt.date.fromisoformat(args.end_date)
        except (TypeError, ValueError):
            sys.exit("dates need --start and --end as YYYY-MM-DD")
        if end < start:
            sys.exit("--end must not be before --start")
        days = (end - start).days
        words = ((start + dt.timedelta(days=d)).strftime(args.format) for d in range(0, days + 1, args.step or 1))
    count = 0
    with open(args.output, "w", encoding="utf-8", newline="\n") as f:
        for w in words:
            f.write(w + "\n")
            count += 1
    print(f"Wrote {count} lines to {args.output}")


def main():
    p = argparse.ArgumentParser(description="Helpers for ffuf.")
    sub = p.add_subparsers(dest="command", required=True)

    a = sub.add_parser("analyze", help="summarize ffuf JSON output (-of json, or -json)")
    a.add_argument("file")
    a.add_argument("--top", type=int, default=15, help="most rows to show per section (default 15)")
    a.set_defaults(func=analyze)

    r = sub.add_parser("request", help="write a raw request file for ffuf -request")
    r.add_argument("-o", "--output", default="req.txt")
    r.add_argument("--method", default="GET")
    r.add_argument("--url", required=True, help="full URL; put FUZZ where the payload goes")
    r.add_argument("--header", action="append", help="'Name: value', repeatable")
    r.add_argument("--body", help="request body; put FUZZ where the payload goes")
    r.set_defaults(func=request)

    w = sub.add_parser("wordlist", help="generate a wordlist")
    w.add_argument("kind", choices=["numbers", "padded", "dates"])
    w.add_argument("-o", "--output", required=True)
    w.add_argument("--start", help="first number, or first date (YYYY-MM-DD)")
    w.add_argument("--end", help="last number, or last date (YYYY-MM-DD)")
    w.add_argument("--step", type=int, help="step between numbers or days (default 1)")
    w.add_argument("--width", type=int, default=4, help="zero-padded width for 'padded' (default 4)")
    w.add_argument("--format", default="%Y-%m-%d", help="date format for 'dates' (default %%Y-%%m-%%d)")
    w.set_defaults(func=wordlist)

    args = p.parse_args()
    if args.command == "wordlist":
        if args.start is None or args.end is None:
            p.error("wordlist needs --start and --end")
        if args.kind == "dates":
            args.start_date, args.end_date = args.start, args.end
        else:
            try:
                args.start, args.end = int(args.start), int(args.end)
            except ValueError:
                p.error("--start and --end must be whole numbers")
    args.func(args)


if __name__ == "__main__":
    main()
