import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [rows, setRows] = React.useState([
    { id: 1, title: "Book", done: false },
    { id: 2, title: "Pack", done: false },
  ]);
  function toggle(id) {
    // Replace this incorrect update. Only toggle the selected row.
    setRows(rows.map(row => ({ ...row, done: !row.done })));
  }
  return <main className="grid grid-cols-1 gap-4 p-4">
    {rows.map(row => <article key={row.id} className="bg-slate-100 p-4">
      <h2>{row.title}</h2>
      <button className="underline" onClick={() => toggle(row.id)}>
        {row.done ? "Done" : "Open"}
      </button>
    </article>)}
  </main>;
}
createRoot(document.getElementById("root")).render(<App />);
