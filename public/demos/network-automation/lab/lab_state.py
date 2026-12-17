"""Laboratorio simulado para la demo web: Catalyst Center, router IOS-XE y Webex.

Reemplaza a la red real. El código de app/ se ejecuta sin cambios; solo las
llamadas de red (requests / ncclient) llegan a este laboratorio en memoria.
"""
import base64
import json
import secrets

DNAC_USER = "devnetuser"
DNAC_PASS = "Lab2026!"
IOSXE_USER = "admin"
IOSXE_PASS = "Lab2026!"
WEBEX_TOKEN = "demo-bot-token"
WEBEX_ROOM = "Y2lzY29zcGFyazovL3VzL1JPT00vZGVtby1yZWQ"

TOKENS = set()

DEVICES = [
    {"hostname": "CORE-LIMA-01", "managementIpAddress": "10.10.20.11", "platformId": "C9500-24Y4C", "family": "Switches and Hubs", "reachabilityStatus": "Reachable", "softwareVersion": "17.9.4a", "role": "CORE"},
    {"hostname": "DIST-LIMA-01", "managementIpAddress": "10.10.20.21", "platformId": "C9300-48U", "family": "Switches and Hubs", "reachabilityStatus": "Reachable", "softwareVersion": "17.9.4a", "role": "DISTRIBUTION"},
    {"hostname": "ACC-LIMA-P2", "managementIpAddress": "10.10.20.31", "platformId": "C9200L-24P-4G", "family": "Switches and Hubs", "reachabilityStatus": "Reachable", "softwareVersion": "17.9.4a", "role": "ACCESS"},
    {"hostname": "ACC-AREQUIPA-01", "managementIpAddress": "10.20.20.31", "platformId": "C9200L-24P-4G", "family": "Switches and Hubs", "reachabilityStatus": "Unreachable", "softwareVersion": "17.6.5", "role": "ACCESS"},
    {"hostname": "EDGE-LIMA-RTR", "managementIpAddress": "10.10.20.1", "platformId": "C8300-1N1S-6T", "family": "Routers", "reachabilityStatus": "Reachable", "softwareVersion": "17.12.2", "role": "BORDER ROUTER"},
    {"hostname": "WLC-LIMA-01", "managementIpAddress": "10.10.20.50", "platformId": "C9800-40-K9", "family": "Wireless Controller", "reachabilityStatus": "Reachable", "softwareVersion": "17.9.4", "role": "ACCESS"},
]

INTERFACES = [
    {"name": "GigabitEthernet1", "description": "WAN - enlace ISP", "type": "iana-if-type:ethernetCsmacd", "enabled": True,
     "ietf-ip:ipv4": {"address": [{"ip": "10.10.20.48", "netmask": "255.255.255.0"}]}},
    {"name": "GigabitEthernet2", "description": "LAN - usuarios", "type": "iana-if-type:ethernetCsmacd", "enabled": True,
     "ietf-ip:ipv4": {"address": [{"ip": "192.168.10.1", "netmask": "255.255.255.0"}]}},
    {"name": "GigabitEthernet3", "description": "Reserva", "type": "iana-if-type:ethernetCsmacd", "enabled": False,
     "ietf-ip:ipv4": {}},
    {"name": "Loopback0", "description": "Router-ID", "type": "iana-if-type:softwareLoopback", "enabled": True,
     "ietf-ip:ipv4": {"address": [{"ip": "1.1.1.1", "netmask": "255.255.255.255"}]}},
]

WEBEX_MESSAGES = []


def upsert_interface(itf):
    for i, current in enumerate(INTERFACES):
        if current["name"] == itf["name"]:
            INTERFACES[i] = itf
            return False
    INTERFACES.append(itf)
    return True


def interfaces_xml():
    parts = []
    for itf in INTERFACES:
        addrs = itf.get("ietf-ip:ipv4", {}).get("address", [])
        ip = ""
        if addrs:
            ip = ("<ipv4 xmlns=\"urn:ietf:params:xml:ns:yang:ietf-ip\"><address><ip>{}</ip>"
                  "<netmask>{}</netmask></address></ipv4>").format(addrs[0]["ip"], addrs[0]["netmask"])
        parts.append("<interface><name>{}</name><description>{}</description>"
                     "<type xmlns:ianaift=\"urn:ietf:params:xml:ns:yang:iana-if-type\">ianaift:{}</type>"
                     "<enabled>{}</enabled>{}</interface>".format(
                         itf["name"], itf.get("description", ""), itf["type"].split(":")[-1],
                         str(itf.get("enabled", True)).lower(), ip))
    return ("<rpc-reply xmlns=\"urn:ietf:params:xml:ns:netconf:base:1.0\" message-id=\"urn:uuid:demo\">"
            "<data><interfaces xmlns=\"urn:ietf:params:xml:ns:yang:ietf-interfaces\">{}</interfaces></data></rpc-reply>").format("".join(parts))


def new_token():
    payload = base64.urlsafe_b64encode(json.dumps({"sub": DNAC_USER, "lab": "demo"}).encode()).decode().rstrip("=")
    token = "eyJhbGciOiJSUzI1NiJ9." + payload + "." + secrets.token_urlsafe(24)
    TOKENS.add(token)
    return token
