# Subnetting & VLSM Reference

## IPv4 CIDR Quick Table

| Prefix | Subnet Mask     | Hosts  | Wildcard      |
|--------|-----------------|--------|---------------|
| /8     | 255.0.0.0       | 16.7M  | 0.255.255.255 |
| /16    | 255.255.0.0     | 65,534 | 0.0.255.255   |
| /20    | 255.255.240.0   | 4,094  | 0.0.15.255    |
| /22    | 255.255.252.0   | 1,022  | 0.0.3.255     |
| /23    | 255.255.254.0   | 510    | 0.0.1.255     |
| /24    | 255.255.255.0   | 254    | 0.0.0.255     |
| /25    | 255.255.255.128 | 126    | 0.0.0.127     |
| /26    | 255.255.255.192 | 62     | 0.0.0.63      |
| /27    | 255.255.255.224 | 30     | 0.0.0.31      |
| /28    | 255.255.255.240 | 14     | 0.0.0.15      |
| /29    | 255.255.255.248 | 6      | 0.0.0.7       |
| /30    | 255.255.255.252 | 2      | 0.0.0.3       |
| /31    | 255.255.255.254 | 2*     | 0.0.0.1       |
| /32    | 255.255.255.255 | 1      | 0.0.0.0       |

**/31**: point-to-point links (RFC 3021) — no broadcast, both addresses usable.

## IPv6 Common Prefixes

| Prefix | Typical Use |
|--------|-------------|
| /32    | ISP allocation |
| /48    | Site allocation |
| /56    | Customer prefix |
| /64    | Single subnet (required for SLAAC) |
| /127   | Point-to-point links (RFC 6164) |
| /128   | Loopback / host route |

## VLSM Design Process

1. List all required subnets, sorted by host count (largest first).
2. Assign the smallest prefix that satisfies each requirement.
3. Track allocated blocks to prevent overlap.
4. Reserve space for growth (typically 2x current need).

## Private Address Ranges (RFC 1918)
- 10.0.0.0/8
- 172.16.0.0/12  (172.16.0.0 – 172.31.255.255)
- 192.168.0.0/16

## Useful Binary Math
- Each bit doubles the address space: /24 → /23 = 2× hosts
- Host bits = 32 − prefix length
- Usable hosts = 2^(host bits) − 2
- Subnet increment = 2^(host bits)  (e.g., /26 → increment of 64)
