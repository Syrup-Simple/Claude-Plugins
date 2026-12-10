# Security Hardening Checklists

## Network Device Hardening (IOS-XE / JunOS)

### Control Plane
```
! Cisco — CoPP (Control Plane Policing)
policy-map COPP-POLICY
 class COPP-CRITICAL   ! BGP, OSPF, LDP
  police rate 10000 pps
 class COPP-IMPORTANT  ! ICMP, SNMP, SSH
  police rate 1000 pps
 class COPP-NORMAL     ! everything else
  police rate 500 pps
 class class-default
  drop
!
control-plane
 service-policy input COPP-POLICY
```

### Management Plane
- [ ] Disable Telnet; enforce SSHv2 only (`transport input ssh`)
- [ ] Set SSH timeout and retries (`ip ssh time-out 60`, `ip ssh authentication-retries 3`)
- [ ] Restrict VTY access with ACL
- [ ] Enable `service password-encryption` + use type 9 (scrypt) hashes
- [ ] Disable unused services: `no ip http server`, `no cdp run` (if not needed),
  `no ip finger`, `no service tcp-small-servers`
- [ ] Configure AAA with TACACS+/RADIUS; local fallback only
- [ ] NTP authentication (`ntp authenticate`, `ntp trusted-key`)
- [ ] SNMP: disable v1/v2c; use SNMPv3 authPriv with AES-128 minimum
- [ ] Out-of-band management interface in separate VRF

### Data Plane
- [ ] uRPF strict mode on customer-facing interfaces
- [ ] IP source guard on access ports
- [ ] Dynamic ARP inspection (DAI) on access VLANs
- [ ] DHCP snooping enabled; trusted only on uplinks
- [ ] Storm control on access ports (broadcast/multicast/unknown-unicast)
- [ ] Port security or 802.1X on wired access
- [ ] BPDU guard on all edge ports

---

## Firewall Policy Checklist

- [ ] Default deny all inbound and outbound
- [ ] No `any`/`any` rules; scope to specific services
- [ ] Log all denied traffic; log permitted traffic for sensitive zones
- [ ] Separate policies per zone pair; no mega-rules mixing zones
- [ ] NAT order-of-operations verified (pre-NAT policy match on PA/ASA)
- [ ] Application-layer inspection enabled for DNS, HTTP, TLS, SMTP
- [ ] IPS/IDS signatures enabled on internet-facing policies
- [ ] URL filtering on outbound web; block newly registered domains
- [ ] TLS inspection for egress (with appropriate privacy policy)
- [ ] Rule expiry dates on temporary permit rules (most NGFWs support tags)

---

## Zero Trust Principles Applied to Network

| Principle | Implementation |
|---|---|
| Verify explicitly | MFA + device posture check before network access |
| Least privilege access | Micro-segmentation; per-workload SGs/policies |
| Assume breach | East-west inspection; lateral movement detection |
| Continuous validation | Re-evaluate trust on session, not just login |

**Practical micro-segmentation (AWS example)**:
```hcl
# Web tier can only reach App tier on port 8080
resource "aws_security_group_rule" "web_to_app" {
  type                     = "egress"
  from_port                = 8080
  to_port                  = 8080
  protocol                 = "tcp"
  source_security_group_id = aws_security_group.app.id
  security_group_id        = aws_security_group.web.id
}
# App tier accepts only from Web tier
resource "aws_security_group_rule" "app_from_web" {
  type                     = "ingress"
  from_port                = 8080
  to_port                  = 8080
  protocol                 = "tcp"
  source_security_group_id = aws_security_group.web.id
  security_group_id        = aws_security_group.app.id
}
```

---

## VPN Security

### IPsec Best Practices (IKEv2)
```
! Prefer AES-256-GCM (AEAD — no separate integrity algo needed)
crypto ikev2 proposal STRONG
 encryption aes-cbc-256
 integrity sha512
 group 20         ! ECDH P-384
!
crypto ipsec transform-set TS-GCM esp-aes-256-gcm
 mode tunnel
```

- [ ] Disable IKEv1 in new deployments
- [ ] Use certificate-based auth (PKI) over PSK for site-to-site
- [ ] Enable DPD (Dead Peer Detection) with aggressive timers
- [ ] Perfect Forward Secrecy (PFS) group 14 minimum, prefer 20/21

---

## Linux Server Network Hardening

```bash
# Kernel parameters (sysctl)
net.ipv4.ip_forward = 0                    # disable routing (unless router)
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.tcp_syncookies = 1
net.ipv4.conf.all.rp_filter = 1            # uRPF strict
net.ipv6.conf.all.accept_ra = 0            # disable RA if static IPv6
net.ipv4.tcp_timestamps = 0               # reduces info leakage (optional)
```

Apply: `sysctl -p /etc/sysctl.d/99-network-hardening.conf`
