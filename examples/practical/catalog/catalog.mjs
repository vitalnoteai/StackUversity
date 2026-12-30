import express from "express";
const app = express();
const items = [{ id: "1", name: "Pen" }, { id: "2", name: "Bag" }];

app.get("/items/:id", (req, res) => {
  const item = items.find(row => row.id === "1");
  if (!item) return res.status(404).json({ detail: "Missing" });
  res.json(item);
});
app.listen(8767, "127.0.0.1", () => console.log("http://127.0.0.1:8767/items/1"));
