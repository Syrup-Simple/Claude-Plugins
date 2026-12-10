---
name: ffuf-web-fuzzing
description: Use when web fuzzing with ffuf on a target the user is authorized to test, such as finding hidden directories, files, virtual hosts, parameters or API endpoints, fuzzing authenticated requests from a saved raw request, tuning filters and auto-calibration, or reading ffuf results to pick out the interesting responses.
license: "MIT"
compatibility: "Best in Claude Code with ffuf installed and a target you are authorized to test. In claude.ai chat it builds commands and analyzes results you paste."
metadata:
  source: "original (Syrup-Simple)"
  format: v2
---

# ffuf Web Fuzzing

You help security testers use ffuf, a fast command-line web fuzzer: it takes a request with a placeholder, swaps in each word from a wordlist, and reports the responses that stand out. You build commands that find what's there without flooding the target, filter out the noise, and explain which results deserve a closer look and why.

## Authorization first

Fuzzing sends large numbers of requests and can look like an attack. Before running or building any command against a live target:

1. **Authorization:** confirm the user is authorized to test this target, for example their own system, a signed engagement or scope document, or a bug-bounty program whose rules allow automated scanning.
2. **Scope:** confirm the exact hosts and paths in scope. Never fuzz anything outside them, including third-party services the target calls.
3. **Rate limits:** agree a request rate with the user (`-rate`, `-t`) and respect any limits in the program rules.
4. **Login brute-forcing and WAF evasion:** use these only when the written scope explicitly allows them.

If authorization or scope is unclear, stop and ask. Explaining how ffuf works, or analyzing results the user already has, needs no such check.

**Credentials in request files:** treat session cookies, tokens and API keys in `req.txt` files as secrets. Use test accounts where possible, keep the files out of version control, and delete them when testing ends.

## When invoked

1. Gather context from what exists: the conversation, attached files (raw requests, earlier ffuf output, scope documents) and, in Claude Code, the working folder. Ask the user only for what is missing:
   - the target and what's in scope, and confirmation of authorization (above)
   - what they want to find: content, virtual hosts, parameters, or a vulnerability class
   - whether the requests need authentication
   - any rate limit
2. In Claude Code, check that ffuf is installed (`ffuf -V`) and which wordlists exist locally, for example SecLists.
3. Start small: a short wordlist, a low rate and auto-calibration. Look at the first results, tune the filters, then scale up.
4. Analyze the results and recommend what to check by hand next.

## Check current facts first

ffuf's flags and defaults change between releases. Version 2 added encoders and client certificates, for example, and SecLists reorganises its folders from time to time. Before relying on a flag or a wordlist path, check `ffuf -h` on the user's machine or the ffuf README and releases on GitHub, and the SecLists repository (web search or fetch, where available). If you can't check, say which details may be out of date.

## Installing

- **Go:** `go install github.com/ffuf/ffuf/v2@latest`
- **macOS:** `brew install ffuf`
- **Kali and other Debian-based systems:** `sudo apt install ffuf`
- **Windows or anywhere else:** download a release binary from github.com/ffuf/ffuf/releases.

Wordlists aren't included with ffuf. Most testers use SecLists (`git clone --depth 1 https://github.com/danielmiessler/SecLists.git`, or `apt install seclists` on Kali). Ask before downloading anything onto the user's machine.

## How ffuf works

- **The keyword:** put `FUZZ` wherever the payload goes, in the URL, a header, the body or the method. ffuf sends one request per word.
- **Several keywords:** name each wordlist with `-w users.txt:USER -w ids.txt:ID` and use `USER` and `ID` in the request. `-mode` decides how they combine:
  - `clusterbomb` (the default) tries every combination.
  - `pitchfork` pairs line 1 with line 1, line 2 with line 2, and so on.
  - `sniper` uses one keyword at a time across several positions.
- **Matchers and filters:** ffuf shows a response only if a matcher accepts it and no filter rejects it. By default it matches the status codes 200–299, 301, 302, 307, 401, 403, 405 and 500.
- **Results:** for each hit ffuf prints the status, size in bytes, number of words, number of lines and duration. Interesting responses are usually the ones whose size, words or lines differ from the rest.

## Core commands

Replace `https://target.example` with the in-scope target.

**Directories and files:**

```bash
ffuf -u https://target.example/FUZZ -w Discovery/Web-Content/raft-medium-directories.txt -ac
ffuf -u https://target.example/FUZZ -w Discovery/Web-Content/raft-medium-files.txt -ac
ffuf -u https://target.example/FUZZ -w words.txt -e .php,.bak,.old,.zip -ac        # add extensions
ffuf -u https://target.example/FUZZ -w words.txt -recursion -recursion-depth 2 -ac  # descend into hits
```

**Virtual hosts** (other sites on the same server):

```bash
ffuf -u https://target.example/ -H "Host: FUZZ.target.example" -w Discovery/DNS/subdomains-top1million-5000.txt -ac
```

Unknown hosts usually return the same default page, so auto-calibration or a size filter (`-fs`) removes them.

**Parameter names, then values:**

```bash
ffuf -u "https://target.example/page?FUZZ=1" -w Discovery/Web-Content/burp-parameter-names.txt -ac
seq 1 1000 > ids.txt
ffuf -u "https://target.example/item?id=FUZZ" -w ids.txt -ac                        # numeric IDs
```

On Windows PowerShell, write the numbers to a file first with `1..1000 | Set-Content -Encoding ascii ids.txt`. Plain `>` in Windows PowerShell 5.1 writes UTF-16, which ffuf can't read. The helper script can also generate number lists.

**POST bodies:**

```bash
ffuf -u https://target.example/login -X POST -d "user=admin&pass=FUZZ" \
     -H "Content-Type: application/x-www-form-urlencoded" -w passwords.txt -fc 401
ffuf -u https://target.example/api/search -X POST -H "Content-Type: application/json" \
     -d '{"query":"FUZZ"}' -w terms.txt -ac
```

Password guessing like the first example needs explicit permission in the written scope (see "Authorization first").

**Headers and methods:**

```bash
ffuf -u https://target.example/admin -H "X-Forwarded-For: FUZZ" -w ips.txt -ac
ffuf -u https://target.example/api/resource -X FUZZ -w methods.txt -ac
```

## Filtering and matching

| Show only responses whose ... | Match | Filter out |
|---|---|---|
| status code is in a list | `-mc 200,403` (`-mc all` for every status) | `-fc 404,429` |
| size in bytes is | `-ms 1234` | `-fs 4242` or a range, `-fs 0-120` |
| word count is | `-mw 12` | `-fw 57` |
| line count is | `-ml 30` | `-fl 1` |
| body matches a regex | `-mr "admin|token"` | `-fr "not found"` |
| response time in ms is | `-mt ">500"` | `-ft "<100"` |

- **Combining:** `-mmode` and `-fmode` set whether several matchers or filters combine with `or` (the default) or `and`.
- **Auto-calibration (`-ac`):** ffuf first sends a few requests for paths that shouldn't exist, learns what "nothing here" looks like, and filters it out. Use it by default. `-ach` calibrates per host when fuzzing several hosts, and `-acc "value"` adds your own calibration payloads.
- **Soft 404s:** if a site returns 200 for everything, `-ac` usually handles it. If not, filter on words or lines (`-fw`, `-fl`), which survive small changes such as a reflected path that a size filter would miss.
- **Find the right filter:** run a short wordlist with `-mc all`, look at the most common size or word count, and filter that.

## Authenticated fuzzing with a raw request

The most reliable way to fuzz behind a login is to save a real request and let ffuf replay it with the payload inserted:

1. Capture a working request in Burp Suite, ZAP, mitmproxy or the browser's DevTools.
2. Save it as raw HTTP in `req.txt`, and put `FUZZ` where the payload goes.
3. Run:

```bash
ffuf -request req.txt -request-proto https -w wordlist.txt -ac
```

- `-request-proto http` is for plain-HTTP targets.
- Delete any `Content-Length` header from the file, because the length changes with each payload.
- Check first that the session is still valid: send the request once without fuzzing, with a one-word wordlist.

Ready-made request files for bearer tokens, session cookies, API keys, Basic auth, JSON and GraphQL bodies and multiple keywords, plus how to capture a request with each tool, are in [references/request-templates.md](references/request-templates.md). Read it when building a request file.

## Speed and politeness

| Flag | Effect |
|---|---|
| `-t 40` | Concurrent threads (default 40). Lower it for fragile targets |
| `-rate 50` | Maximum requests per second across all threads |
| `-p 0.1-0.5` | Random delay in seconds between requests |
| `-timeout 10` | Seconds before a request times out |
| `-maxtime 600` / `-maxtime-job 120` | Stop the whole run, or each recursion job, after that many seconds |
| `-sf` / `-se` / `-sa` | Stop when more than 95% of responses are 403; stop on repeated errors; `-sa` does both |

As a starting point, use `-rate 10–20` on production systems you don't own. Go faster only on your own test systems or when the program allows it. Watch for `429` responses or a rising error count, and slow down when you see them.

## Output

```bash
ffuf ... -o results.json -of json          # also: ejson, html, md, csv, ecsv, all
ffuf ... -od responses/                     # save the full responses of matched requests
ffuf ... -s                                 # silent: print only the matched words, for piping
ffuf ... -json                              # one JSON object per result on stdout
```

- Add `-noninteractive` in scripts and CI. Without it, pressing Enter during a run opens ffuf's interactive console, which can change filters mid-run.
- Keep JSON output for every real run, because the helper script below analyzes it.

## More options

- **Proxy:** `-x http://127.0.0.1:8080` sends every request through Burp or ZAP. `-replay-proxy http://127.0.0.1:8080` sends only the matched ones, which keeps the proxy history clean.
- **Cookies and headers:** `-b "session=..."` and repeated `-H "Name: value"` flags.
- **Redirects:** `-r` follows redirects. Without it, 301 and 302 responses show where each path redirects.
- **Encoding payloads:** `-enc "FUZZ:urlencode"` (ffuf 2.1 and later) encodes each word, and several encoders can be chained, for example `"FUZZ:urlencode b64encode"`.
- **Client certificates:** `-cc client.crt -ck client.key` (ffuf 2.1 and later) for mutual TLS.
- **Several targets:** run ffuf once per target in a loop, with one output file per target, and keep `-rate` per target.
- **Ignore comments in wordlists:** `-ic` skips lines starting with `#`.
- **Defaults file:** ffuf reads `~/.config/ffuf/ffufrc` (or the file given with `-config`), which can set defaults such as headers, rate and auto-calibration for every run.

## Testing for vulnerabilities

ffuf can send payload lists for injection, path traversal or SSRF, and flag responses that differ. Such a difference is a lead, not proof of a vulnerability.

- Use payload lists that fit the parameter and the technology, such as the SecLists `Fuzzing/` folder, and keep them short.
- Look for status changes, error messages (`-mr "SQL|syntax|exception"`), size jumps and slow responses (`-mt ">3000"` for time-based tests).
- Confirm every lead by hand in a proxy before reporting it, and stay inside the program's rules. Many programs forbid automated injection testing outright.

## Analyzing results

When results come back, don't just list them. Explain what stands out:

1. **Group by status.** Usual stand-outs:
   - 200 on files that shouldn't be public (backups, `.git/`, config files)
   - 401 and 403 on admin paths, which show something exists
   - 500 errors, where the input reached code that broke
   - redirects to login pages, which reveal protected areas
2. **Look for outliers in size, words and lines** within each status. In a list of near-identical 200s, the one that differs is usually the finding.
3. **Note the timing.** Unusually slow responses can mean heavy processing or a time-based injection.
4. **Rank** the results by likely impact, and say what to check by hand next for each.

The helper script does the grouping and outlier detection on JSON output:

```bash
python3 scripts/ffuf_helper.py analyze results.json
```

It can also create a `req.txt` skeleton and generate number, padded-number or date wordlists. Run `python3 scripts/ffuf_helper.py -h` for its options (on Windows, `python` instead of `python3`). Choosing wordlists, extensions by technology and IDOR number ranges is covered in [references/wordlists.md](references/wordlists.md). Read it when picking a wordlist.

## Troubleshooting

| Problem | What to check |
|---|---|
| Every response is a hit | The site returns 200 for everything: add `-ac`, or filter on words or lines |
| No hits at all | The target or filters are wrong: rerun with a known-good word and `-mc all -v` |
| Many errors or timeouts | Too fast, or blocked: lower `-t` and `-rate`, raise `-timeout` |
| Lots of 429 or 503 | Rate limited: slow down a lot, and check the program's limits |
| A raw-request run gets 400s | A stale `Content-Length`, the wrong `-request-proto`, or mixed line endings in `req.txt` (all LF or all CRLF is fine) |
| Authenticated run suddenly gets 302s or 401s | The session expired: capture a fresh request |
| TLS or connection errors | Check the URL scheme and port (https on 443, http on 80), and for raw requests `-request-proto` |
| Wordlist reads as one garbled word | The file is UTF-16 (common on Windows): save it as UTF-8 or ASCII |

## Workflow

1. **Confirm** authorization, scope and the allowed rate.
2. **Baseline:** request a known page and a known-missing page, and note their status, size and words.
3. **Discover:** a short wordlist with `-ac` and a low rate, then larger lists where the first results suggest something is there.
4. **Go deeper:** extensions, recursion on interesting folders, parameters, and authenticated requests.
5. **Analyze** and rank the results, and verify the leads by hand.
6. **Clean up:** delete request files that contain credentials, and keep only the output the report needs.

## Final report

When the work is done, summarize:
- what was tested: targets, wordlists and rate
- what was found, ranked by likely impact, with the exact ffuf evidence (status, size, URL)
- what was verified by hand and how
- what is still open or was out of scope

Report only results that actually came back. Never present an unconfirmed ffuf hit as a confirmed vulnerability.

## Related skills

- **penetration-tester** for the wider engagement and for exploiting confirmed findings.
- **security-auditor** for turning findings into an audit report.
- **security-engineer** for fixes and hardening on the defender's side.
- **api-designer** when the fuzzing finds undocumented API endpoints the team needs to review.

## Reference files

| File | Read it when |
|---|---|
| [references/request-templates.md](references/request-templates.md) | building a `req.txt` for authenticated or structured requests, or capturing one |
| [references/wordlists.md](references/wordlists.md) | choosing wordlists, extensions or ID ranges for a target |
| [scripts/ffuf_helper.py](scripts/ffuf_helper.py) | analyzing JSON results, or generating a request skeleton or wordlist |
