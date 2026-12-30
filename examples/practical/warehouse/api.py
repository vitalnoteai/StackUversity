from http.server import BaseHTTPRequestHandler, HTTPServer
import os
import redis

db = redis.Redis(host=os.environ["DB_HOST"], socket_timeout=2)


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/items/pen":
            return self.send_error(404)
        db.set("pen", "4")
        self.send_response(201)
        self.end_headers()

    def do_GET(self):
        if self.path != "/items/pen":
            return self.send_error(404)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(db.get("pen") or b"empty")


HTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
