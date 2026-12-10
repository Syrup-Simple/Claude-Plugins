# Cloud Networking Patterns

## AWS

### VPC Design — Hub & Spoke via Transit Gateway
```
┌────────────────── AWS Region ──────────────────────┐
│                                                     │
│  ┌─ Inspection VPC ──────────────┐                 │
│  │  [GWLB] ── [Palo Alto NVA]   │                 │
│  └───────────────┬───────────────┘                 │
│                  │                                  │
│          [Transit Gateway]                          │
│         /        │         \                        │
│ [Spoke A]   [Spoke B]   [Spoke C]                  │
│ 10.1/16     10.2/16     10.3/16                    │
│                  │                                  │
│          [Direct Connect GW]                        │
└──────────────────┼─────────────────────────────────┘
                   │ (private VIF)
              [On-Prem DC]
```

Key design decisions:
- **Inspection VPC**: centralize east-west and north-south inspection.
- **TGW route tables**: one per security domain (prod/dev/shared-services).
- **CIDR discipline**: never overlap; reserve /8 per cloud, /16 per region.
- **DNS**: Route 53 Resolver endpoints in shared-services VPC; all VPCs use
  central resolver via TGW.

### Security Group vs. NACL
| Feature | Security Group | NACL |
|---|---|---|
| Statefulness | Stateful | Stateless |
| Scope | ENI/instance | Subnet |
| Rule evaluation | All rules | First match |
| Use case | App-layer allow | Subnet-level deny |

**Pattern**: SGS for app logic, NACLs only to block known bad CIDRs or enforce
isolation at subnet boundary.

### VPC Endpoints
```hcl
# Gateway endpoint (S3/DynamoDB — free, route-table based)
resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${var.region}.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = [aws_route_table.private.id]
}

# Interface endpoint (PrivateLink — ENI-based, DNS overrides)
resource "aws_vpc_endpoint" "ssm" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.region}.ssm"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = var.private_subnet_ids
  security_group_ids  = [aws_security_group.endpoint_sg.id]
  private_dns_enabled = true
}
```

---

## Azure

### Hub-Spoke with Azure Firewall
```
┌──────── Azure Region ─────────────────────────────┐
│                                                    │
│  ┌─ Hub VNet (10.0.0.0/16) ────────────────────┐  │
│  │  [Azure Firewall] ← UDR default → all spokes│  │
│  │  [VPN/ExpressRoute GW]                       │  │
│  │  [Azure Bastion]                             │  │
│  └────────────────┬────────────────────────────┘  │
│         VNet Peering (no gateway transit)          │
│          /                  \                      │
│  [Spoke A 10.1/16]   [Spoke B 10.2/16]            │
└───────────────────────────────────────────────────┘
```

UDR to force-tunnel through Azure Firewall:
```hcl
resource "azurerm_route_table" "spoke_udr" {
  name                          = "spoke-a-udr"
  resource_group_name           = azurerm_resource_group.main.name
  location                      = var.location
  disable_bgp_route_propagation = true  # block GW routes in spokes

  route {
    name                   = "force-tunnel-all"
    address_prefix         = "0.0.0.0/0"
    next_hop_type          = "VirtualAppliance"
    next_hop_in_ip_address = azurerm_firewall.hub.ip_configuration[0].private_ip_address
  }
}
```

### Private DNS Zones
```hcl
resource "azurerm_private_dns_zone" "blob" {
  name                = "privatelink.blob.core.windows.net"
  resource_group_name = azurerm_resource_group.main.name
}

resource "azurerm_private_dns_zone_virtual_network_link" "hub_link" {
  name                  = "hub-link"
  resource_group_name   = azurerm_resource_group.main.name
  private_dns_zone_name = azurerm_private_dns_zone.blob.name
  virtual_network_id    = azurerm_virtual_network.hub.id
  registration_enabled  = false
}
```

---

## GCP

### Shared VPC (Host/Service Project)
```
┌─ Organization ─────────────────────────────────────┐
│                                                     │
│  ┌─ Host Project ──────────────────────────────┐   │
│  │  Shared VPC: 10.0.0.0/8                     │   │
│  │  [Cloud Router + BGP to on-prem]            │   │
│  │  [Cloud NAT per region]                     │   │
│  └─────────────────────────────────────────────┘   │
│         │                    │                      │
│  [Service Project A]  [Service Project B]           │
│  (uses subnets from host VPC via IAM binding)       │
└─────────────────────────────────────────────────────┘
```

Cloud Router BGP config (gcloud):
```bash
gcloud compute routers create cr-hub \
  --network=shared-vpc \
  --region=us-central1 \
  --asn=65001

gcloud compute routers add-bgp-peer cr-hub \
  --peer-name=on-prem-peer \
  --peer-asn=65002 \
  --interface=vpn-tunnel-interface \
  --region=us-central1 \
  --advertised-route-priority=100
```

---

## Multi-Cloud Connectivity Patterns

| Pattern | Use Case | Latency | Cost |
|---|---|---|---|
| Site-to-site IPsec | Dev/test, low-bandwidth | High | Low |
| AWS DX + Azure ER via colocation | Production, < 100ms SLA | Low | High |
| SD-WAN overlay (Megaport, Equinix Fabric) | Multi-cloud fabric | Medium | Medium |
| Cloud-native peering (TGW ↔ TGW via partner) | AWS-to-AWS cross-region | Low | Medium |

**IP overlap gotcha**: always run IPAM before allocating cloud CIDRs. Common
mistake — 10.0.0.0/16 used in both on-prem and cloud, then TGW attachment
fails or routes blackhole silently.
