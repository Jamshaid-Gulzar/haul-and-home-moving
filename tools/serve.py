# Local preview server that never lets the browser keep stale copies.
# Usage: python tools/serve.py 5190   (run from the site folder)
import sys, http.server, socketserver

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()

class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

port = int(sys.argv[1]) if len(sys.argv) > 1 else 5190
with Server(("", port), NoCache) as s:
    print(f"serving on http://127.0.0.1:{port}/ (no cache)", flush=True)
    s.serve_forever()
