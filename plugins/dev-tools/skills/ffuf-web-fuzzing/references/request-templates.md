# Request templates

Raw HTTP request files for `ffuf -request req.txt -request-proto https -w wordlist.txt -ac`. Each template marks the payload position with `FUZZ`. Replace the host, paths and credentials with the user's own, from a request captured on the in-scope target.

Rules for every request file:
- **Request line:** the first line is the method, path and HTTP version, followed by the headers, a blank line and the body (if any).
- **Content-Length:** delete any `Content-Length` header, because the body length changes with each payload.
- **Credentials:** use a test account's credentials, and treat the file as a secret (see "Authorization first" in SKILL.md).
- **Line endings:** save with Unix (LF) or Windows (CRLF) line endings consistently. Mixed endings can corrupt the body.

## Contents
- Bearer token (JWT or OAuth access token)
- Session cookie with a CSRF token
- API key in a header
- Basic authentication
- JSON body
- Form body
- Several payload positions
- GraphQL
- Capturing a request

## Bearer token

```http
GET /api/v1/users/FUZZ HTTP/1.1
Host: api.target.example
Authorization: Bearer eyJhbGciOi...REPLACE
Accept: application/json
```

Access tokens expire, often within minutes to an hour. Check the token's `exp` claim before a long run, and capture a fresh request when results turn into 401s.

## Session cookie with a CSRF token

```http
POST /account/settings HTTP/1.1
Host: app.target.example
Cookie: session=REPLACE
Content-Type: application/x-www-form-urlencoded
X-CSRF-Token: REPLACE

display_name=FUZZ
```

ffuf sends the same CSRF token every time. If the app issues a new token per request, every request after the first fails. Instead, fuzz endpoints that don't check CSRF (most GET endpoints and many JSON APIs), or ask whether the test environment can relax the check.

## API key in a header

```http
GET /v2/reports/FUZZ HTTP/1.1
Host: api.target.example
X-API-Key: REPLACE
Accept: application/json
```

Some APIs take the key as a query parameter instead (`?api_key=...`). Copy exactly what the captured request does.

## Basic authentication

```http
GET /admin/FUZZ HTTP/1.1
Host: target.example
Authorization: Basic dXNlcjpwYXNz
```

The value is `base64("user:password")`. On the command line, `-H "Authorization: Basic ..."` with `-u` works just as well.

## JSON body

```http
POST /api/orders/search HTTP/1.1
Host: api.target.example
Authorization: Bearer REPLACE
Content-Type: application/json

{"status":"FUZZ","limit":50}
```

- **Quotes:** payloads containing `"` or `\` break the JSON. Use `-enc "FUZZ:jsonescape"` where the user's ffuf version has it (check `ffuf -h`), or pick a wordlist without those characters.
- **Types:** to test whether a field accepts other types, put `FUZZ` outside the quotes (`{"limit":FUZZ}`) and fuzz with values like `0`, `-1`, `null`, `[]` and `"x"`.

## Form body

```http
POST /search HTTP/1.1
Host: target.example
Content-Type: application/x-www-form-urlencoded

q=FUZZ&page=1
```

URL-encode payloads that contain `&`, `=`, `+` or spaces: `-enc "FUZZ:urlencode"`.

## Several payload positions

```http
GET /api/tenants/TENANT/documents/DOC HTTP/1.1
Host: api.target.example
Authorization: Bearer REPLACE
```

```bash
ffuf -request req.txt -request-proto https -w tenants.txt:TENANT -w doc-ids.txt:DOC -mode clusterbomb -ac
```

- **Mode:** `clusterbomb` tries every pair, so the request count is the length of one list times the other. Check the total before running. `pitchfork` pairs the lists line by line, for example usernames with their own IDs.
- **IDOR tests:** sign in as user A, then request user B's objects with A's token. Any 200 with B's data is the finding.

## GraphQL

```http
POST /graphql HTTP/1.1
Host: api.target.example
Authorization: Bearer REPLACE
Content-Type: application/json

{"query":"query { user(id: \"FUZZ\") { id email role } }"}
```

GraphQL usually returns 200 even for errors, so filter on the body instead, for example `-fr "\"errors\""` or `-mr "\"email\""`. When introspection is off, field names can be fuzzed against the error messages ("Did you mean ...?"), if the program allows it.

## Capturing a request

**Burp Suite or ZAP:** send the request through the proxy, find it in the HTTP history, then use "Copy to file" (Burp) or "Save Raw" (ZAP). Replace the value to fuzz with `FUZZ`.

**Browser DevTools:** in the Network panel, right-click the request and choose "Copy as cURL". Rebuild it as raw HTTP:
- the method and path on the first line
- each `-H` value as a header line
- the `--data` value as the body

**mitmproxy:** select the flow and export it as raw (`e`, then "raw request"), or save the flow and edit it.

**From a curl command you already have:** run it once with `-v` to see the exact request line and headers it sends, then copy those into `req.txt`.

**Check before fuzzing:**

```bash
printf 'test\n' > one.txt
ffuf -request req.txt -request-proto https -w one.txt -mc all -v
```

The response should be the same as in the browser or proxy. If you get a redirect to the login page or a 401, the session or token is wrong or expired.
