from fastapi import FastAPI, HTTPException

app = FastAPI()
products = {1: "Pen", 2: "Bag"}


def lookup(item_id):
    name = products.get(item_id)
    if name is not None:
        return {"id": item_id, "name": name}


@app.get("/items/{item_id}")
def read(item_id: int):
    item = lookup(1)  # Use the requested ID here.
    # Missing items should raise HTTPException with 404 and detail "Missing".
    return item
