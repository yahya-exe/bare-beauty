"""Local dev server: static files with caching disabled, so edits show on refresh.

Usage (from the project folder):  python tools/serve.py [port]
"""
import http.server
import os
import sys
from functools import partial

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    """Static handler that never lets the browser cache and always sends correct JS/CSS types."""

    # Explicit types: some Python builds read MIME types from the OS and get .js wrong,
    # which makes browsers refuse ES modules.
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".csv": "text/csv; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    handler = partial(NoCacheHandler, directory=ROOT)
    # Loopback only: this is a dev server, not for the network.
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as srv:
        print(f"Serving {ROOT} at http://localhost:{port}")
        srv.serve_forever()


if __name__ == "__main__":
    main()
