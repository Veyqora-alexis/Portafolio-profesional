"""Sustituto mínimo de 'requests' para la demo web.

Expone la misma API que usa el proyecto (get, post, request, exceptions) y
responde desde el laboratorio simulado (lab_state) en lugar de la red.
"""
import json as _json
import time as _time
from urllib.parse import urlparse as _urlparse

import lab_state as _lab
from . import exceptions  # noqa: F401
from .exceptions import ConnectionError, HTTPError  # noqa: F401

__version__ = "2.31.0 (simulado)"


class Response:
    def __init__(self, status_code, body=None, url="", reason=""):
        self.status_code = status_code
        self._body = body
        self.url = url
        self.reason = reason or {200: "OK", 201: "Created", 204: "No Content", 401: "Unauthorized",
                                 403: "Forbidden", 404: "Not Found", 409: "Conflict"}.get(status_code, "")
        self.ok = status_code < 400
        self.headers = {"Content-Type": "application/json", "X-Demo": "laboratorio-simulado"}

    @property
    def text(self):
        return "" if self._body is None else _json.dumps(self._body)

    def json(self):
        if self._body is None:
            raise ValueError("Respuesta sin contenido JSON")
        return self._body

    def raise_for_status(self):
        if self.status_code >= 400:
            raise HTTPError("{} Client Error: {} for url: {}".format(self.status_code, self.reason, self.url), response=self)


def _basic_ok(auth, user, password):
    return auth is not None and tuple(auth) == (user, password)


def request(method, url, **kw):
    method = method.upper()
    _time.sleep(0)  # sin bloqueo real
    u = _urlparse(url)
    host, path = (u.hostname or ""), u.path.rstrip("/")
    if host in ("", "localhost") or host.endswith(".invalid"):
        raise ConnectionError("Failed to establish a new connection: [Errno -2] Name or service not known")

    # --- Catalyst Center -------------------------------------------------
    if path == "/dna/system/api/v1/auth/token" and method == "POST":
        if not _basic_ok(kw.get("auth"), _lab.DNAC_USER, _lab.DNAC_PASS):
            return Response(401, {"error": "Authentication has failed. Please provide valid credentials."}, url)
        return Response(200, {"Token": _lab.new_token()}, url)
    if path == "/dna/intent/api/v1/network-device" and method == "GET":
        token = (kw.get("headers") or {}).get("X-Auth-Token")
        if token not in _lab.TOKENS:
            return Response(401, {"exp": "Token inválido o vencido"}, url)
        return Response(200, {"response": [dict(d) for d in _lab.DEVICES], "version": "1.0"}, url)

    # --- IOS-XE RESTCONF -------------------------------------------------
    if path.startswith("/restconf/data/ietf-interfaces:interfaces"):
        if not _basic_ok(kw.get("auth"), _lab.IOSXE_USER, _lab.IOSXE_PASS):
            return Response(401, None, url)
        hdrs = kw.get("headers") or {}
        if method in ("PUT", "POST", "PATCH") and hdrs.get("Content-Type") != "application/yang-data+json":
            return Response(415, None, url)
        if method == "GET" and path == "/restconf/data/ietf-interfaces:interfaces":
            return Response(200, {"ietf-interfaces:interfaces": {"interface": [dict(i) for i in _lab.INTERFACES]}}, url)
        if "/interface=" in path:
            name = path.split("/interface=")[1]
            if method == "GET":
                for itf in _lab.INTERFACES:
                    if itf["name"] == name:
                        return Response(200, {"ietf-interfaces:interface": itf}, url)
                return Response(404, None, url)
            if method == "PUT":
                data = kw.get("data") or "{}"
                try:
                    itf = _json.loads(data)["ietf-interfaces:interface"]
                except (ValueError, KeyError):
                    return Response(400, None, url)
                if itf.get("name") != name:
                    return Response(400, None, url)
                created = _lab.upsert_interface(itf)
                return Response(201 if created else 204, None, url)
            if method == "DELETE":
                before = len(_lab.INTERFACES)
                _lab.INTERFACES[:] = [i for i in _lab.INTERFACES if i["name"] != name]
                return Response(204 if len(_lab.INTERFACES) < before else 404, None, url)
        return Response(405, None, url)

    # --- Webex -----------------------------------------------------------
    if host == "webexapis.com" and path == "/v1/messages" and method == "POST":
        auth = (kw.get("headers") or {}).get("Authorization", "")
        if auth != "Bearer " + _lab.WEBEX_TOKEN:
            return Response(401, {"message": "The request requires a valid access token set in the Authorization request header."}, url)
        body = kw.get("json") or {}
        if body.get("roomId") != _lab.WEBEX_ROOM:
            return Response(404, {"message": "Could not find a room with provided ID."}, url)
        msg = {"id": "Y2lzY29zcGFyazovL3VzL01FU1NBR0UvZGVtby0" + str(len(_lab.WEBEX_MESSAGES) + 1),
               "roomId": body["roomId"], "markdown": body.get("markdown", ""), "personEmail": "inventario-bot@webex.bot"}
        _lab.WEBEX_MESSAGES.append(msg)
        return Response(200, msg, url)

    raise ConnectionError("HTTPSConnectionPool(host='{}', port=443): Max retries exceeded".format(host))


def get(url, **kw):
    return request("GET", url, **kw)


def post(url, **kw):
    return request("POST", url, **kw)


def put(url, **kw):
    return request("PUT", url, **kw)


def delete(url, **kw):
    return request("DELETE", url, **kw)
