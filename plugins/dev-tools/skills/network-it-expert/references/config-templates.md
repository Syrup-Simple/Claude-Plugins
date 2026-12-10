# Vendor Config Templates

## Cisco IOS-XE

### OSPF Area Design
```
router ospf 1
 router-id 10.0.0.1
 area 0 authentication message-digest
 area 10 stub no-summary          ! totally stubby
 passive-interface default
 no passive-interface GigabitEthernet0/0/1
 network 10.0.0.0 0.255.255.255 area 0
 network 192.168.10.0 0.0.0.255 area 10
 auto-cost reference-bandwidth 100000  ! tune for 100G links
```

### VLAN + STP (access switch)
```
vlan 10
 name SERVERS
vlan 20
 name USERS
!
spanning-tree mode rapid-pvst
spanning-tree portfast default
spanning-tree bpduguard enable
!
interface GigabitEthernet0/1
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
!
interface GigabitEthernet0/24
 switchport mode trunk
 switchport trunk allowed vlan 10,20
 spanning-tree guard root
```

### HSRP (gateway redundancy)
```
interface Vlan10
 ip address 10.10.10.2 255.255.255.0
 standby version 2
 standby 10 ip 10.10.10.1
 standby 10 priority 110
 standby 10 preempt delay minimum 30
 standby 10 authentication md5 key-string SECRET
 standby 10 track GigabitEthernet0/0/0 decrement 20
```

### QoS — DSCP marking + queuing skeleton
```
policy-map MARK-INBOUND
 class VOIP-RTP
  set dscp ef
 class SIGNALING
  set dscp cs3
 class DEFAULT
  set dscp default
!
policy-map QUEUE-OUTBOUND
 class VOIP-EF
  priority percent 20
 class CRITICAL-DATA
  bandwidth percent 30
  random-detect dscp-based
 class class-default
  fair-queue
```

---

## Juniper JunOS

### BGP with policy
```
protocols {
    bgp {
        group EBGP-UPSTREAM {
            type external;
            peer-as 65000;
            local-address 192.0.2.1;
            neighbor 192.0.2.2 {
                description "ISP-A";
                import IMPORT-FROM-ISP;
                export EXPORT-TO-ISP;
            }
        }
    }
}
policy-options {
    prefix-list OWN-PREFIXES {
        10.0.0.0/8;
    }
    policy-statement EXPORT-TO-ISP {
        term ALLOW-OWN {
            from {
                prefix-list OWN-PREFIXES;
            }
            then accept;
        }
        term DENY-REST {
            then reject;
        }
    }
    policy-statement IMPORT-FROM-ISP {
        term DENY-DEFAULT {
            from {
                route-filter 0.0.0.0/0 exact;
            }
            then reject;
        }
        term ACCEPT-REST {
            then accept;
        }
    }
}
```

### Firewall Filter (stateless ACL)
```
firewall {
    family inet {
        filter PROTECT-RE {
            term ALLOW-BGP {
                from {
                    protocol tcp;
                    port bgp;
                    source-address { 192.0.2.0/30; }
                }
                then accept;
            }
            term ALLOW-ICMP {
                from { protocol icmp; }
                then accept;
            }
            term DENY-ALL {
                then {
                    discard;
                    syslog;
                    count DENIED-PACKETS;
                }
            }
        }
    }
}
```

---

## Palo Alto Networks (PAN-OS)

### Security Policy Structure
```xml
<!-- Zone-based policy: Trust → Untrust -->
<entry name="Allow-Outbound-Web">
  <from><member>Trust</member></from>
  <to><member>Untrust</member></to>
  <source><member>any</member></source>
  <destination><member>any</member></destination>
  <application>
    <member>ssl</member>
    <member>web-browsing</member>
  </application>
  <service><member>application-default</member></service>
  <action>allow</action>
  <profile-setting>
    <profiles>
      <url-filtering><member>STRICT-URL</member></url-filtering>
      <virus><member>default</member></virus>
    </profiles>
  </profile-setting>
  <log-start>no</log-start>
  <log-end>yes</log-end>
</entry>
```

### NAT Policy (Source NAT)
```xml
<entry name="SNAT-Trust-to-Untrust">
  <from><member>Trust</member></from>
  <to><member>Untrust</member></to>
  <source><member>10.0.0.0/8</member></source>
  <destination><member>any</member></destination>
  <service>any</service>
  <nat-type>ipv4</nat-type>
  <source-translation>
    <dynamic-ip-and-port>
      <interface-address>
        <interface>ethernet1/1</interface>
      </interface-address>
    </dynamic-ip-and-port>
  </source-translation>
</entry>
```

---

## Linux (ip / nftables / systemd-networkd)

### Static routing + policy routing
```bash
# Add static route
ip route add 10.20.0.0/16 via 192.168.1.1 dev eth0 metric 100

# Policy routing — route table 100 for traffic from 10.0.1.0/24
ip rule add from 10.0.1.0/24 table 100
ip route add default via 203.0.113.1 table 100

# Verify
ip route show table 100
ip rule show
```

### Bond / LACP (systemd-networkd)
```ini
# /etc/systemd/network/10-bond0.netdev
[NetDev]
Name=bond0
Kind=bond

[Bond]
Mode=802.3ad
TransmitHashPolicy=layer3+4
LACPTransmitRate=fast
MIIMonitorSec=100ms

# /etc/systemd/network/20-bond0.network
[Match]
Name=bond0

[Network]
Address=10.0.0.10/24
Gateway=10.0.0.1
DNS=10.0.0.53
```
