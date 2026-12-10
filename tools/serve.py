"""Local test server that never caches, so edits and rebakes show up on reload.
Run from the repo root:  python tools/serve.py   then open http://localhost:8801
(another port: python tools/serve.py 8802, or set PORT, as the desktop app's preview does when 8801 is taken)
"""
import http.server
import os
import sys


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the page asks for its 110 files at once; the default queue of 5 turned some away


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8801))
    Server(('', port), NoCache).serve_forever()
