from http.server import BaseHTTPRequestHandler, HTTPServer
import json

items = {"/items/1": {"id": 1, "name": "Pen"}, "/items/2": {"id": 2, "name": "Bag"}}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        found = self.path in items
        body = json.dumps(items.get(self.path, {"detail": "Missing"})).encode()
        self.send_response(200 if found else 404)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print("Open http://127.0.0.1:8765/items/1")
    HTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
