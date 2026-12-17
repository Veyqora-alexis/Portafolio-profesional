import xml.etree.ElementTree as ET

import lab_state as _lab

NS_IF = "urn:ietf:params:xml:ns:yang:ietf-interfaces"
NS_IP = "urn:ietf:params:xml:ns:yang:ietf-ip"


class AuthenticationError(Exception):
    pass


class _Reply:
    def __init__(self, xml="", ok=True, errors=None):
        self.xml = xml
        self.data_xml = xml
        self.ok = ok
        self.errors = errors or []


class _Session:
    def __init__(self, host):
        self.host = host
        self.connected = True
        self.session_id = 4711

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.connected = False
        return False

    def get_config(self, source="running", filter=None):
        return _Reply(_lab.interfaces_xml())

    def edit_config(self, target="running", config=None, **kw):
        root = ET.fromstring(config)
        for itf in root.iter("{%s}interface" % NS_IF):
            ip = itf.findtext("{%s}ipv4/{%s}address/{%s}ip" % (NS_IP, NS_IP, NS_IP))
            mask = itf.findtext("{%s}ipv4/{%s}address/{%s}netmask" % (NS_IP, NS_IP, NS_IP))
            _lab.upsert_interface({
                "name": itf.findtext("{%s}name" % NS_IF),
                "description": itf.findtext("{%s}description" % NS_IF) or "",
                "type": "iana-if-type:softwareLoopback",
                "enabled": (itf.findtext("{%s}enabled" % NS_IF) or "true") == "true",
                "ietf-ip:ipv4": {"address": [{"ip": ip, "netmask": mask}]} if ip else {},
            })
        return _Reply("<ok/>")

    def close_session(self):
        self.connected = False


def connect(host=None, port=830, username=None, password=None, **kw):
    if not host or host.endswith(".invalid"):
        raise OSError("Could not open socket to {}:{}".format(host, port))
    if (username, password) != (_lab.IOSXE_USER, _lab.IOSXE_PASS):
        raise AuthenticationError("Authentication failed.")
    return _Session(host)
