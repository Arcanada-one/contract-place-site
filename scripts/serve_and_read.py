#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Pavel Valentov and Knowledge Contract Arcana contributors
# SPDX-License-Identifier: Apache-2.0
"""Serve the generated publication with http.server and read it back over HTTP.

The public CI runner drops every loopback connection of its job user
(nftables ci_public_egress, 127.0.0.0/8), and jobs cannot create a network
namespace, so a listener on 127.0.0.1 is unreachable there. This check binds no
socket: http.client connections to the check's own origin are carried over
socket.socketpair() to the real SimpleHTTPRequestHandler. Everything above the
transport (request parsing, file serving, status codes, bodies) is the stock
http.server and urllib code.

Usage: serve_and_read.py [PUBLIC_DIR]   (default: public)
"""
from __future__ import annotations

from functools import partial
import http.client
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import socket
import sys
from urllib.error import HTTPError
from urllib.request import urlopen

HOST, PORT = "127.0.0.1", 40080  # Origin label only; nothing listens on it.

PAGES = [
    ('/', 'contract.place'),
    ('/en/', 'contract.place'),
    ('/ru/', 'lang="ru"'),
    ('/zh-Hans/', 'lang="zh-Hans"'),
    ('/en/science/', 'semantic-objects-and-context'),
    ('/en/science/semantic-objects-and-context/', '<math'),
    ('/en/engineering/specifications/knowledge-contract-core/', 'Pavel Valentov'),
    ('/en/engineering/studies/editorial-skill-pilot/', 'Pavel Valentov'),
    ('/en/reference/glossary/', 'Work Item'),
    ('/en/appendices/api-integration/', 'Pavel Valentov'),
    ('/en/search/', 'document-search'),
    ('/en/programme/', 'Meaning Geometry'),
    ('/ru/programme/', 'Геометрия смыслов'),
    ('/zh-Hans/programme/', '意义几何'),
    ('/en/roadmap/', 'id="rm-25"'),
    ('/ru/roadmap/', 'Дорожная карта'),
    ('/zh-Hans/roadmap/', '路线图'),
]
ASSETS = ('/style.css', '/app.js', '/analytics.js', '/content.js', '/search.js',
          '/theme.js', '/favicon.svg', '/robots.txt', '/llms.txt',
          '/sitemap.xml', '/publication.json', '/roadmap.json', '/programme.json', '/404.html')
FONT_ASSETS = (
    ('/assets/SourceSans3-Regular.woff2', 'font/woff2'),
    ('/assets/SourceSerif4-Regular.woff2', 'font/woff2'),
    ('/assets/Manrope-Variable.ttf', 'font/ttf'),
)


def main(directory: str) -> int:
    handler = partial(SimpleHTTPRequestHandler, directory=directory)
    server = ThreadingHTTPServer((HOST, PORT), handler, bind_and_activate=False)
    server.daemon_threads = True
    real_connect = http.client.HTTPConnection.connect
    served = 0

    def connect(conn):
        nonlocal served
        if (conn.host, conn.port) != (HOST, PORT):
            return real_connect(conn)
        client, server_side = socket.socketpair()
        client.settimeout(conn.timeout)
        server.process_request(server_side, (HOST, 0))
        conn.sock = client
        served += 1

    http.client.HTTPConnection.connect = connect
    try:
        base = f'http://{HOST}:{PORT}'
        for path, needle in PAGES:
            with urlopen(base + path, timeout=5) as response:
                assert response.status == 200, path
                assert needle in response.read().decode('utf-8'), (path, needle)
        for path in ASSETS:
            with urlopen(base + path, timeout=5) as response:
                assert response.status == 200, path
                assert response.read(), path
        for path, expected_ct in FONT_ASSETS:
            with urlopen(base + path, timeout=5) as response:
                assert response.status == 200, path
                ct = (response.headers.get('Content-Type') or '').split(';')[0].strip().lower()
                assert ct == expected_ct, (path, ct, expected_ct)
                assert response.read(), path
        try:
            urlopen(base + '/en/no-such-page/', timeout=5)
            raise SystemExit('A missing page must not answer 200')
        except HTTPError as error:
            assert error.code == 404
        expected = len(PAGES) + len(ASSETS) + len(FONT_ASSETS) + 1
        assert served == expected, f'served {served} requests, expected {expected}'
    finally:
        http.client.HTTPConnection.connect = real_connect
        server.server_close()
    print(f'Served publication PASS: {len(PAGES)} pages, {len(ASSETS)} assets, 1 missing page answered 404')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'public'))
