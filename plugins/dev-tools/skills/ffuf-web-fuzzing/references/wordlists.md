# Wordlists

How to pick wordlists, extensions and ID ranges. Paths are relative to a SecLists checkout. SecLists reorganises now and then, so confirm a path exists (`ls`, or the repository on GitHub) before using it.

## Contents
- Choosing a size
- Content discovery
- Virtual hosts and subdomains
- Parameters
- APIs
- Files worth finding
- Extensions by technology
- Payload lists
- ID ranges for IDOR tests
- Custom wordlists

## Choosing a size

Bigger isn't better on a live target. A list's request count multiplies with extensions (`-e`), recursion and extra keywords.

| Stage | Size | Example |
|---|---|---|
| First look | Up to about 5,000 words | `Discovery/Web-Content/common.txt`, `quickhits.txt` |
| Main discovery | About 20,000–60,000 | `raft-medium-directories.txt`, `raft-medium-files.txt` |
| Thorough, own systems or with permission | 100,000+ | `raft-large-*`, `directory-list-2.3-medium.txt` |

At `-rate 20`, 60,000 requests take about 50 minutes. Work out the time before starting, and tell the user.

## Content discovery

All in `Discovery/Web-Content/`:

- **`common.txt`:** short and general. A good first pass.
- **`quickhits.txt`:** well-known sensitive paths, such as admin panels, status pages and config files.
- **`raft-small-*`, `raft-medium-*`, `raft-large-*`:** these come in `-directories`, `-files` and `-words` versions. Use directories with recursion, and files without extensions added.
- **`directory-list-2.3-*.txt`:** large lists based on crawling real sites. Newer SecLists names them `DirBuster-2007_directory-list-2.3-*.txt`.
- **`CMS/`:** per-platform lists (WordPress, Drupal, Joomla and others). Use these once the technology is known.

Use the newer Assetnote wordlists (wordlists.assetnote.io), built from current internet data, when SecLists finds little.

## Virtual hosts and subdomains

`Discovery/DNS/subdomains-top1million-5000.txt`, `-20000` and `-110000`. ffuf tests virtual hosts through the `Host` header. Discovering DNS records is a separate job for DNS tools.

## Parameters

- **`Discovery/Web-Content/burp-parameter-names.txt`:** common parameter names for finding hidden parameters.
- **Names from the app itself:** collect parameter names from the app's JavaScript and HTML, which often beats generic lists.

## APIs

- **`Discovery/Web-Content/api/`:** endpoint and object names, such as `api-endpoints.txt` and `objects.txt`.
- **Version prefixes:** fuzz version paths (`/v1/`, `/v2/`, `/api/internal/`) and then the resources under each.
- **Specs first:** look for an OpenAPI or Swagger file (`/openapi.json`, `/swagger.json`, `/api-docs`, `/v3/api-docs`) before fuzzing. If one exists, it lists the endpoints for you.

## Files worth finding

| Kind | Examples |
|---|---|
| Source control | `.git/HEAD`, `.git/config`, `.svn/entries`, `.hg/` |
| Environment and config | `.env`, `config.php.bak`, `web.config`, `appsettings.json`, `application.yml` |
| Backups and archives | `backup.zip`, `site.tar.gz`, `db.sql`, `dump.sql` |
| Editor and OS leftovers | `index.php~`, `.index.php.swp`, `.DS_Store` |
| Debug and status | `phpinfo.php`, `server-status`, `actuator/env`, `actuator/heapdump`, `debug/` |

A 200 on any of these is worth checking by hand straight away. Don't download large files, such as heap dumps or database dumps, without the user's agreement: they may contain real personal data.

## Extensions by technology

Find the technology first from response headers, cookies and error pages, then add only matching extensions with `-e`:

| Technology | Extensions |
|---|---|
| PHP | `.php`, `.phtml`, `.inc`, `.php.bak` |
| ASP.NET | `.aspx`, `.asp`, `.ashx`, `.asmx`, `.config` |
| Java | `.jsp`, `.do`, `.action`, `.jsf` |
| Python | `.py`, plus framework routes without extensions |
| Ruby | `.rb`, `.erb`, plus routes without extensions |
| Node.js | `.js`, `.json`, `.map` (source maps can expose source code) |
| Anywhere | `.bak`, `.old`, `.orig`, `.tmp`, `.zip`, `.tar.gz`, `.txt`, `.log` |

Each extension multiplies the request count. Three extensions on a 20,000-word list make 80,000 requests.

## Payload lists

The SecLists `Fuzzing/` folder holds payloads by vulnerability class, for example `Fuzzing/LFI/` for path traversal and folders for SQL injection, XSS and special characters. Use these only when the scope allows vulnerability testing, keep the lists short, and confirm every lead by hand (see "Testing for vulnerabilities" in SKILL.md).

## ID ranges for IDOR tests

- **Sequential numbers:** `python3 scripts/ffuf_helper.py wordlist numbers --start 1 --end 5000 -o ids.txt`, or `seq 1 5000 > ids.txt` on Linux or macOS.
- **Zero-padded:** `python3 scripts/ffuf_helper.py wordlist padded --start 1 --end 999 --width 4 -o ids.txt` gives 0001–0999.
- **Dates:** `python3 scripts/ffuf_helper.py wordlist dates --start 2026-01-01 --end 2026-12-31 --format %Y%m%d -o dates.txt`, for files named by date.
- **Around a known ID:** if the user's own object is 10452, try a window like 10000–11000 before wider ranges.
- **UUIDs:** random UUIDs can't be guessed. Collect real ones from other responses (lists, exports, links) and test those.

Always use the user's own test accounts on both sides of an IDOR test, and stop as soon as access to another user's data is confirmed.

## Custom wordlists

- **Words from the target:** words from the target's own pages and JavaScript often find what generic lists miss. Tools like CeWL or a crawler's output can build them.
- **Combining lists:** merge and remove duplicates with `sort -u a.txt b.txt > combined.txt`.
- **Comments:** strip comment lines, or run ffuf with `-ic`.
- **Encoding:** save wordlists as UTF-8 without a byte-order mark (BOM). Windows PowerShell 5.1 writes UTF-16 by default, and its `-Encoding utf8` adds a BOM. Use `Set-Content -Encoding ascii`, or generate the list with the helper script, which writes plain UTF-8.
