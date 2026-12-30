type Task = { title: string; done: string };
const first: Task = { title: "Book", done: false };
const second: Task = { title: "Pack", done: "yes" };
function finished(t: Task): boolean {
  return t.done;
}
console.log(finished(first), finished(second));
